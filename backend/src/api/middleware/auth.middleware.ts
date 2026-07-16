import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import { AppError } from "../../domain/errors";

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "gem-traceability";
const JWKS_URI = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`;
const ISSUER = `${KEYCLOAK_URL}/realms/${REALM}`;

const client = jwksClient({ jwksUri: JWKS_URI, cache: true, rateLimit: true });

function getKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    callback(null, key?.getPublicKey());
  });
}

export interface TokenPayload {
  sub: string;
  email?: string;
  realm_access?: { roles: string[] };
  email_verified?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return next(new AppError(401, "Missing or invalid authorization header"));
  }
  const token = auth.slice(7);
  jwt.verify(token, getKey, { issuer: ISSUER, algorithms: ["RS256"] }, (err, decoded) => {
    if (err) return next(new AppError(401, "Invalid or expired token"));
    req.user = decoded as TokenPayload;
    next();
  });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const roles = req.user?.realm_access?.roles || [];
  if (!roles.includes("ADMIN")) {
    return next(new AppError(403, "Administrator access required"));
  }
  next();
}
