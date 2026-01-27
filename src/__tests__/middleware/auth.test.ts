import jwt from 'jsonwebtoken';
import { requireUser } from '../../middleware/auth';
import { Request, Response, NextFunction } from 'express';

describe('Auth Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      headers: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 if no authorization header', () => {
    requireUser(mockReq as any, mockRes as any, mockNext);
    
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ message: 'Not authenticated' });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 500 if JWT_SECRET is not configured', () => {
    const originalSecret = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;
    
    mockReq.headers = {
      authorization: 'Bearer valid.token.here',
    };

    requireUser(mockReq as any, mockRes as any, mockNext);
    
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ message: 'Server configuration error' });

    process.env.JWT_SECRET = originalSecret;
  });

  it('should return 401 if token is invalid', () => {
    process.env.JWT_SECRET = 'test-secret-key';
    mockReq.headers = {
      authorization: 'Bearer invalid.token',
    };

    requireUser(mockReq as any, mockRes as any, mockNext);
    
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid token' });
  });

  it('should call next() with valid token and set req.user', () => {
    process.env.JWT_SECRET = 'test-secret-key';
    const payload = { userId: 'user123', email: 'test@example.com' };
    const token = jwt.sign(payload, 'test-secret-key');
    
    mockReq.headers = {
      authorization: `Bearer ${token}`,
    };

    requireUser(mockReq as any, mockRes as any, mockNext);
    
    expect(mockNext).toHaveBeenCalled();
    expect((mockReq as any).user).toEqual(payload);
  });
});