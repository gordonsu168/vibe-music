export declare class AudioEngine {
    private browser;
    private page;
    init(): Promise<void>;
    play(state: 'Idle' | 'Thinking' | 'Generating' | 'Error'): Promise<void>;
    stop(): Promise<void>;
}
//# sourceMappingURL=engine.d.ts.map