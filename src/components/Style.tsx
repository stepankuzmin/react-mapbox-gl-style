import React, {type ReactNode} from 'react';

export interface StyleProps {
    version?: number;
    children?: ReactNode;
}

export function Style({version = 8, children}: StyleProps) {
    return React.createElement('style', {version}, children);
}
