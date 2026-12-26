import {Request,Response,NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import {User} from '../models';
export class HttpError extends Error {constructor(public code:number,message:string){super(message)}}
export const asyncRoute=(fn:(req:Request,res:Response)=>Promise<any>)=>(req:Request,res:Response,next:NextFunction)=>{Promise.resolve(fn(req,res)).catch(next)};
export type AuthRequest=Request & {actor?:{id:string;role:string}};
export const requireAuth=asyncRoute(async(req,res)=>{
 const token=req.cookies?.access_token; if(!token)throw new HttpError(401,'Sign in required');
 let payload:any;try{payload=jwt.verify(token,process.env.JWT_SECRET!)}catch{throw new HttpError(401,'Session expired')}
 const user=await User.findById(payload.sub);if(!user||user.get('blocked'))throw new HttpError(401,'Account unavailable');
 (req as AuthRequest).actor={id:String(user._id),role:String(user.get('role'))};
});
// Express middleware adapter: asyncRoute above is its own handler, so use this variant that calls next on success.
export const auth=async(req:Request,res:Response,next:NextFunction)=>{try{
 const token=req.cookies?.access_token;if(!token)throw new HttpError(401,'Sign in required');
 const payload=jwt.verify(token,process.env.JWT_SECRET!) as jwt.JwtPayload;
 const user=await User.findById(payload.sub);if(!user||user.get('blocked'))throw new HttpError(401,'Account unavailable');
 (req as AuthRequest).actor={id:String(user._id),role:String(user.get('role'))};next();
 }catch(e){next(e)}};
export const roles=(...allowed:string[])=>(req:Request,res:Response,next:NextFunction)=>allowed.includes((req as AuthRequest).actor?.role||'')?next():next(new HttpError(403,'Forbidden'));
export const uid=(req:Request)=>(req as AuthRequest).actor!.id;
