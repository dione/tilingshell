type ObjectWithSignals = {
    connect: (..._args: any[]) => number;
    disconnect: (_id: number) => void;
};

export default class SignalHandling {
    private readonly _entries: Map<
        number,
        { id: number; obj: ObjectWithSignals }
    >;
    private _nextEntryId: number;

    constructor() {
        this._entries = new Map();
        this._nextEntryId = 0;
    }

    public connect(
        obj: ObjectWithSignals,
        key: string,
        fun: (..._args: never[]) => void,
    ) {
        const signalId = obj.connect(key, fun);
        this._entries.set(this._nextEntryId++, { id: signalId, obj });

        return signalId;
    }

    public disconnect(): boolean;
    public disconnect(_obj: ObjectWithSignals): boolean;
    public disconnect(obj?: ObjectWithSignals): boolean {
        if (!obj) {
            const had = this._entries.size > 0;
            this._entries.forEach((entry) => entry.obj.disconnect(entry.id));
            this._entries.clear();
            return had;
        }
        let found = false;
        this._entries.forEach((entry, entryId) => {
            if (entry.obj === obj) {
                obj.disconnect(entry.id);
                this._entries.delete(entryId);
                found = true;
            }
        });
        return found;
    }
}
