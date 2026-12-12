const express=require('express');
const app=express();
app.use(express.json());
app.get('/health', (req,res)=>{
  res.status(200).json({status:'OK'});
});
module.exports=app; 
const authRoutes = require('./routes/auth.routes');

app.use('/api/auth', authRoutes);
const eventRoutes = require('./routes/event.routes');
app.use('/api/events', eventRoutes);
const bookingRoutes = require('./routes/booking.routes');

app.use('/api/events', bookingRoutes);
const myBookingsRoutes = require('./routes/my-bookings.routes');

app.use('/api/bookings', myBookingsRoutes);