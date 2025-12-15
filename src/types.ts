export type Prettify<T> = {
    [K in keyof T]: T[K];
} & {};

export type RemoveIndexSignature<T> = {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: T[K];
};

export type Clean<T> = Prettify<RemoveIndexSignature<T>>;
