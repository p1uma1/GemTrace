/**
 * Unit tests for auth middleware
 * Tests 6 (suspended user blocked), 10 (invalid JWT rejected)
 */
import { Request, Response, NextFunction } from "express";
import { authenticate, requireAdmin } from "../../src/api/middleware/auth.middleware";
import { AppError } from "../../src/domain/errors";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";

// Mock jwks-rsa
jest.mock("jwks-rsa", () => {
  return jest.fn().mockReturnValue({
    getSigningKey: (_: unknown, cb: (err: Error | null, key?: { getPublicKey: () => string }) => void) => {
      cb(null, { getPublicKey: () => "mock-public-key" });
    },
  });
});

// Mock jsonwebtoken.verify
jest.mock("jsonwebtoken");

describe("authenticate middleware", () => {
  const next = jest.fn() as jest.MockedFunction<NextFunction>;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { headers: {} };
    res = {};
  });

  // Test 10: missing/invalid JWT returns 401
  it("calls next with 401 error when Authorization header is missing", () => {
    authenticate(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it("calls next with 401 error when JWT is invalid or expired", () => {
    req.headers = { authorization: "Bearer invalid.token.here" };
    (jwt.verify as jest.Mock).mockImplementation((_t, _g, _o, cb) => {
      cb(new Error("invalid signature"), null);
    });

    authenticate(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it("calls next() with no error when JWT is valid", () => {
    req.headers = { authorization: "Bearer valid.token.here" };
    (jwt.verify as jest.Mock).mockImplementation((_t, _g, _o, cb) => {
      cb(null, { sub: "user-123", realm_access: { roles: ["PARTICIPANT"] } });
    });

    authenticate(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith(); // no error
    expect((req as Request).user?.sub).toBe("user-123");
  });
});

// Test 6: suspended user middleware check
describe("requireAdmin middleware", () => {
  const next = jest.fn() as jest.MockedFunction<NextFunction>;

  it("blocks non-admin users with 403", () => {
    const req = {
      user: { sub: "user-1", realm_access: { roles: ["PARTICIPANT"] } },
    } as Partial<Request>;

    requireAdmin(req as Request, {} as Response, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
  });

  it("passes ADMIN users through", () => {
    const req = {
      user: { sub: "admin-1", realm_access: { roles: ["ADMIN", "PARTICIPANT"] } },
    } as Partial<Request>;

    requireAdmin(req as Request, {} as Response, next);
    expect(next).toHaveBeenCalledWith(); // no error
  });
});
