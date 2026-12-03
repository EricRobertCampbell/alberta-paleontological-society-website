import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import {
    createStoppableRenderLoop,
    disposeObject3D,
    handleLoadedGltfScene,
    wireThreeDScanDialog,
} from './threeDScanViewer'

describe('createStoppableRenderLoop', () => {
    it('starts the animation loop and stops it with dispose on stop()', () => {
        const setAnimationLoop = vi.fn()
        const dispose = vi.fn()
        const animate = vi.fn()

        const session = createStoppableRenderLoop({
            setAnimationLoop,
            animate,
            dispose,
        })

        expect(setAnimationLoop).toHaveBeenCalledTimes(1)
        const loop = setAnimationLoop.mock.calls[0][0]
        expect(typeof loop).toBe('function')
        loop()
        expect(animate).toHaveBeenCalledTimes(1)

        session.stop()
        expect(setAnimationLoop).toHaveBeenLastCalledWith(null)
        expect(dispose).toHaveBeenCalledTimes(1)
        expect(session.isStopped()).toBe(true)
    })

    it('does not run animate after stop, and stop is idempotent', () => {
        const setAnimationLoop = vi.fn()
        const dispose = vi.fn()
        const animate = vi.fn()

        const session = createStoppableRenderLoop({
            setAnimationLoop,
            animate,
            dispose,
        })
        const loop = setAnimationLoop.mock.calls[0][0] as () => void

        session.stop()
        loop()
        session.stop()

        expect(animate).not.toHaveBeenCalled()
        expect(dispose).toHaveBeenCalledTimes(1)
        expect(setAnimationLoop).toHaveBeenCalledWith(null)
    })
})

describe('wireThreeDScanDialog', () => {
    function makeDialogUi() {
        const canvas = {} as HTMLCanvasElement
        const closeHandlers: Array<() => void> = []
        const clickHandlers: Array<() => void> = []
        const dialog = {
            addEventListener: (type: string, handler: () => void) => {
                if (type === 'close') {
                    closeHandlers.push(handler)
                }
            },
            showModal: vi.fn(),
            querySelector: (selector: string) =>
                selector === 'canvas' ? canvas : null,
            close: () => {
                for (const handler of closeHandlers) {
                    handler()
                }
            },
        } as unknown as HTMLDialogElement & { close: () => void }
        const openButton = {
            addEventListener: (type: string, handler: () => void) => {
                if (type === 'click') {
                    clickHandlers.push(handler)
                }
            },
            click: () => {
                for (const handler of clickHandlers) {
                    handler()
                }
            },
        } as unknown as HTMLElement & { click: () => void }

        return { dialog, canvas, openButton }
    }

    it('stops the session when the dialog closes', () => {
        const { dialog, canvas, openButton } = makeDialogUi()
        const stop = vi.fn()
        const createSession = vi.fn(() => ({
            stop,
            isStopped: () => false,
        }))

        wireThreeDScanDialog({
            dialog,
            openButton,
            createSession,
        })

        openButton.click()
        expect(createSession).toHaveBeenCalledWith(canvas)
        expect(dialog.showModal).toHaveBeenCalled()

        dialog.close()
        expect(stop).toHaveBeenCalledTimes(1)
    })

    it('stops the previous session before starting another open', () => {
        const { dialog, openButton } = makeDialogUi()
        const firstStop = vi.fn()
        const secondStop = vi.fn()
        const createSession = vi
            .fn()
            .mockReturnValueOnce({
                stop: firstStop,
                isStopped: () => false,
            })
            .mockReturnValueOnce({
                stop: secondStop,
                isStopped: () => false,
            })

        wireThreeDScanDialog({
            dialog,
            openButton,
            createSession,
        })

        openButton.click()
        openButton.click()

        expect(firstStop).toHaveBeenCalledTimes(1)
        expect(createSession).toHaveBeenCalledTimes(2)

        dialog.close()
        expect(secondStop).toHaveBeenCalledTimes(1)
    })
})

describe('handleLoadedGltfScene', () => {
    it('discards a late-loaded model when the session is already stopped', () => {
        const session = createStoppableRenderLoop({
            setAnimationLoop: vi.fn(),
            animate: vi.fn(),
            dispose: vi.fn(),
        })
        session.stop()

        const geometry = new THREE.BoxGeometry()
        const texture = new THREE.Texture()
        const material = new THREE.MeshBasicMaterial({ map: texture })
        const root = new THREE.Mesh(geometry, material)
        const disposeGeometry = vi.spyOn(geometry, 'dispose')
        const disposeMaterial = vi.spyOn(material, 'dispose')
        const disposeTexture = vi.spyOn(texture, 'dispose')
        const onActive = vi.fn()

        handleLoadedGltfScene({
            session,
            sceneRoot: root,
            onActive,
        })

        expect(onActive).not.toHaveBeenCalled()
        expect(disposeGeometry).toHaveBeenCalledTimes(1)
        expect(disposeMaterial).toHaveBeenCalledTimes(1)
        expect(disposeTexture).toHaveBeenCalledTimes(1)
    })

    it('adopts the model when the session is still active', () => {
        const session = createStoppableRenderLoop({
            setAnimationLoop: vi.fn(),
            animate: vi.fn(),
            dispose: vi.fn(),
        })
        const root = new THREE.Object3D()
        const onActive = vi.fn()

        handleLoadedGltfScene({
            session,
            sceneRoot: root,
            onActive,
        })

        expect(onActive).toHaveBeenCalledWith(root)
    })
})

describe('disposeObject3D', () => {
    it('disposes textures referenced by materials', () => {
        const geometry = new THREE.BoxGeometry()
        const texture = new THREE.Texture()
        const material = new THREE.MeshBasicMaterial({ map: texture })
        const root = new THREE.Mesh(geometry, material)
        const disposeTexture = vi.spyOn(texture, 'dispose')

        disposeObject3D(root)

        expect(disposeTexture).toHaveBeenCalledTimes(1)
    })
})
