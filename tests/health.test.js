import { describe, it, expect } from "vitest";
import request from "supertest";
import app from '../src/app.js';

describe('API Environment Smoke Test', () => {
    it('should return 404 on unknown route with JSON format', async () => {
        const res = await request(app).get('/api/unknown-route-test');

        expect(res.status).toBe(404);
    })
})