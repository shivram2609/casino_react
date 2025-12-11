import { Request, Response, NextFunction } from 'express';
import { parseString } from 'xml2js';

export const xmlParser = (req: Request, res: Response, next: NextFunction) => {
  if (req.is('application/xml') && typeof req.body === 'string') {
    parseString(req.body, { explicitArray: false, trim: true }, (err, result) => {
      if (err) {
        return res.status(400).send({
          result: {
            code: '400',
            message: 'Invalid XML format'
          }
        });
      }
      req.body = result;
      next();
    });
  } else {
    next();
  }
}; 