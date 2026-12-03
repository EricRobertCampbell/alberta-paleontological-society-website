import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { THREE_D_SCAN_LOCATION } from './constants'

export type ThreeDScanSession = {
    stop: () => void
    isStopped: () => boolean
}

type CreateStoppableRenderLoopParams = {
    setAnimationLoop: (callback: (() => void) | null) => void
    animate: () => void
    dispose: () => void
}

type WireThreeDScanDialogParams = {
    dialog: HTMLDialogElement
    openButton: HTMLElement
    createSession: (canvas: HTMLCanvasElement) => ThreeDScanSession
}

type CreateThreeDScanSessionParams = {
    canvas: HTMLCanvasElement
    filename: string
}

type HandleLoadedGltfSceneParams = {
    session: ThreeDScanSession
    sceneRoot: THREE.Object3D
    onActive: (root: THREE.Object3D) => void
}

export function wireThreeDScanDialog({
    dialog,
    openButton,
    createSession,
}: WireThreeDScanDialogParams): void {
    let session: ThreeDScanSession | null = null

    const stopSession = () => {
        if (!session) {
            return
        }
        session.stop()
        session = null
    }

    dialog.addEventListener('close', stopSession)

    openButton.addEventListener('click', () => {
        const canvas = dialog.querySelector(
            'canvas'
        ) as HTMLCanvasElement | null
        if (!canvas) {
            console.error('No canvas found in modal!')
            return
        }

        stopSession()
        dialog.showModal()
        session = createSession(canvas)
    })
}

export function createThreeDScanSession({
    canvas,
    filename,
}: CreateThreeDScanSessionParams): ThreeDScanSession {
    const scene = new THREE.Scene()
    const sizes = {
        width: canvas.offsetWidth,
        height: canvas.offsetHeight,
        ratio: canvas.offsetWidth / canvas.offsetHeight,
    }
    const camera = new THREE.PerspectiveCamera(75, sizes.ratio, 0.01, 1000)
    scene.add(camera)

    scene.add(new THREE.AmbientLight(0xffffff, 0.5))

    const light = new THREE.PointLight(0xffffff, 0.5, 0, 1)
    camera.add(light)

    const renderer = new THREE.WebGLRenderer({ alpha: true, canvas })
    renderer.setClearColor(0xffffff, 0)
    renderer.setSize(sizes.width, sizes.height)

    const controls = new OrbitControls(camera, renderer.domElement)
    camera.position.set(1, 1, 1)
    controls.update()

    const disposables: Array<{ dispose: () => void }> = [controls, renderer]
    let model: THREE.Object3D | null = null

    const session = createStoppableRenderLoop({
        setAnimationLoop: (callback) => {
            renderer.setAnimationLoop(callback)
        },
        animate: () => {
            controls.update()
            renderer.render(scene, camera)
        },
        dispose: () => {
            if (model) {
                disposeObject3D(model)
                scene.remove(model)
                model = null
            }
            for (const disposable of disposables) {
                disposable.dispose()
            }
            disposables.length = 0
        },
    })

    const loader = new GLTFLoader()
    const modelUrl = `${THREE_D_SCAN_LOCATION}${filename}`
    loader.load(
        modelUrl,
        (gltf) => {
            handleLoadedGltfScene({
                session,
                sceneRoot: gltf.scene,
                onActive: (root) => {
                    model = root
                    scene.add(model)

                    const box = new THREE.Box3().setFromObject(model)
                    const center = box.getCenter(new THREE.Vector3())
                    model.position.sub(center)

                    camera.position.set(0.1, 0.1, 0.1)
                    camera.lookAt(new THREE.Vector3(0, 0, 0))
                    camera.updateProjectionMatrix()
                    controls.update()
                    renderer.render(scene, camera)
                },
            })
        },
        undefined,
        (error) => {
            console.error('An error happened', error)
        }
    )

    return session
}

export function createStoppableRenderLoop({
    setAnimationLoop,
    animate,
    dispose,
}: CreateStoppableRenderLoopParams): ThreeDScanSession {
    let stopped = false

    setAnimationLoop(() => {
        if (stopped) {
            return
        }
        animate()
    })

    return {
        stop() {
            if (stopped) {
                return
            }
            stopped = true
            setAnimationLoop(null)
            dispose()
        },
        isStopped() {
            return stopped
        },
    }
}

export function handleLoadedGltfScene({
    session,
    sceneRoot,
    onActive,
}: HandleLoadedGltfSceneParams): void {
    if (session.isStopped()) {
        disposeObject3D(sceneRoot)
        return
    }
    onActive(sceneRoot)
}

export function disposeObject3D(root: THREE.Object3D): void {
    root.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) {
            mesh.geometry.dispose()
        }
        const material = mesh.material
        if (!material) {
            return
        }
        if (Array.isArray(material)) {
            for (const entry of material) {
                disposeMaterial(entry)
            }
            return
        }
        disposeMaterial(material)
    })
}

function disposeMaterial(material: THREE.Material): void {
    for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) {
            value.dispose()
        }
    }
    material.dispose()
}
