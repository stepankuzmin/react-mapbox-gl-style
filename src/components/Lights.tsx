import React, {type ReactNode} from 'react';

export type LightsProps = {
    children?: ReactNode;
};

export function Lights({children}: LightsProps): React.ReactElement {
    return React.createElement('lights', {}, children);
}
