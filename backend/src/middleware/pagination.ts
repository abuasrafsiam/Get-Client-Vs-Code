import { Request, Response, NextFunction } from "express";

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

const DEFAULT_PAGE_SIZE = parseInt(process.env.DEFAULT_PAGE_SIZE || "20");
const MAX_PAGE_SIZE = parseInt(process.env.MAX_PAGE_SIZE || "100");

export function paginationMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  let page = parseInt(req.query.page as string) || 1;
  let limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;

  // Validate pagination params
  if (page < 1) page = 1;
  if (limit < 1) limit = 1;
  if (limit > MAX_PAGE_SIZE) limit = MAX_PAGE_SIZE;

  const offset = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    offset,
  };

  next();
}

declare global {
  namespace Express {
    interface Request {
      pagination?: PaginationParams;
    }
  }
}

export function sendPaginated<T>(
  req: Request,
  res: Response,
  data: T[],
  totalCount: number,
  statusCode = 200
) {
  const pagination = req.pagination!;
  const totalPages = Math.ceil(totalCount / pagination.limit);

  res.status(statusCode).json({
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: totalCount,
      totalPages,
      hasNextPage: pagination.page < totalPages,
      hasPrevPage: pagination.page > 1,
    },
  });
}
