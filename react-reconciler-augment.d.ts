import 'react-reconciler';
import type {ReactNode, Component} from 'react';

// Augment @types/react-reconciler with React 19 methods
declare module 'react-reconciler' {
    interface Reconciler<Container, Instance, TextInstance, SuspenseInstance, FormInstance, PublicInstance> {
        updateContainerSync(
            element: ReactNode,
            container: OpaqueRoot,
            parentComponent?: Component<unknown, unknown> | null,
            callback?: (() => void) | null,
        ): void;

        flushSyncWork(): void;
    }
}
