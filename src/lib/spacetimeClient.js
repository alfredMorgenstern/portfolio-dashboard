const createQueryUrl = (base, table, filter) => {
    const url = new URL(`${base.replace(/\/$/, '')}/tables/${table}`);
    Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
        }
    });
    return url.toString();
};
export const createSpacetimeClient = ({ apiUrl, wsUrl }) => {
    const subscribers = new Map();
    const reconnectHandlers = new Set();
    let socket = null;
    let pendingMessages = [];
    let connected = false;
    const connect = () => {
        socket = new WebSocket(wsUrl);
        socket.addEventListener('open', () => {
            connected = true;
            pendingMessages.forEach((message) => socket?.send(message));
            pendingMessages = [];
            subscribers.forEach((subscriber, key) => {
                socket?.send(JSON.stringify({ type: 'subscribe', table: subscriber.table, filter: subscriber.filter, requestId: key }));
            });
            reconnectHandlers.forEach((handler) => handler());
        });
        socket.addEventListener('message', (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (!payload || typeof payload !== 'object') {
                    return;
                }
                const key = payload.requestId ?? `${payload.table}:${JSON.stringify(payload.filter ?? {})}`;
                const subscriber = subscribers.get(key);
                if (subscriber && Array.isArray(payload.rows)) {
                    subscriber.cb(payload.rows, { updatedAt: payload.updatedAt ?? new Date().toISOString() });
                }
            }
            catch (error) {
                console.warn('Spacetime message decoding failed', error);
            }
        });
        socket.addEventListener('close', () => {
            connected = false;
            socket = null;
            setTimeout(connect, 2500);
        });
        socket.addEventListener('error', () => {
            connected = false;
            socket?.close();
        });
    };
    connect();
    const send = (message) => {
        const payload = JSON.stringify(message);
        if (connected && socket?.readyState === WebSocket.OPEN) {
            socket.send(payload);
        }
        else {
            pendingMessages.push(payload);
        }
    };
    const subscribe = (table, filter, cb) => {
        const key = `${table}:${JSON.stringify(filter)}`;
        const subscriber = { table, filter, cb };
        subscribers.set(key, subscriber);
        send({ type: 'subscribe', table, filter, requestId: key });
        return () => {
            subscribers.delete(key);
            send({ type: 'unsubscribe', requestId: key });
        };
    };
    const fetcher = async (table, filter) => {
        const response = await fetch(createQueryUrl(apiUrl, table, filter));
        if (!response.ok) {
            throw new Error(`Failed to fetch ${table}: ${response.status}`);
        }
        return (await response.json());
    };
    const onReconnect = (cb) => {
        reconnectHandlers.add(cb);
        return () => reconnectHandlers.delete(cb);
    };
    const close = () => {
        socket?.close();
        socket = null;
        connected = false;
    };
    return {
        subscribe,
        fetch: fetcher,
        onReconnect,
        close,
    };
};
