import mongoose from 'mongoose';
import {Cart,Product,Coupon,Order} from '../models';
import {HttpError} from '../middleware/security';
export const totals=(subtotal:number,discount:number)=>{const taxable=Math.max(0,subtotal-discount);const tax=Math.round(taxable*0.05*100)/100;const shipping=taxable>=999?0:79;return {subtotal,discount,tax,shipping,total:Math.round((taxable+tax+shipping)*100)/100}};
export async function quote(userId:string,code?:string,session?:mongoose.ClientSession){
 const cart=await Cart.findOne({user:userId}).session(session||null);
 if(!cart?.get('items')?.length)throw new HttpError(400,'Cart is empty');
 const items=[] as Array<{product:mongoose.Types.ObjectId,name:string,image:string,quantity:number,unitPrice:number}>;
 for(const item of cart.get('items')){
  const p=await Product.findById(item.product).session(session||null);
  if(!p||!p.get('visible')||p.get('stock')<item.quantity)throw new HttpError(409,'Product unavailable or insufficient stock');
  items.push({product:p._id,name:p.get('name'),image:p.get('images')[0]||'',quantity:item.quantity,unitPrice:p.get('price')});
 }
 const subtotal=Math.round(items.reduce((n,i)=>n+i.unitPrice*i.quantity,0)*100)/100;
 let coupon:any=null,discount=0;
 if(code){coupon=await Coupon.findOne({code:code.toUpperCase(),active:true}).session(session||null);
  if(!coupon||(coupon.get('expiresAt')&&coupon.get('expiresAt')<new Date())||(coupon.get('usageLimit')&&coupon.get('used')>=coupon.get('usageLimit')))throw new HttpError(400,'Coupon invalid or expired');
  discount=Math.min(subtotal,coupon.get('type')==='PERCENT'?Math.round(subtotal*coupon.get('value'))/100:coupon.get('value'));
 }
 return {items,coupon,...totals(subtotal,discount)};
}
export async function reserveStock(order:any,session:mongoose.ClientSession){
 for(const i of order.items){const result=await Product.updateOne({_id:i.product,stock:{$gte:i.quantity}},{$inc:{stock:-i.quantity,sold:i.quantity}},{session});if(!result.modifiedCount)throw new HttpError(409,'Stock changed. Try again');}
}
