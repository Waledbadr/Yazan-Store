/// <reference types="@cloudflare/workers-types" />

interface Env {
    DB: D1Database;
}

declare module 'next' {
    interface NextRequest {
        env?: Env;
    }
}

export { };
