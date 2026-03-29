import express from 'express';
const eventRouter = express.Router();

import {
createEvent,
deleteEvent,
updateEvent,
getEvents,
getSingleEvent,
getUserEvents
} from '../controllers/event.controller.js';

import {
checkAuth,
checkIsAdmin
} from './../middlewares/user.middleware.js';

import upload from "../middlewares/multer.middleware.js"; // ✅ REQUIRED


eventRouter.get('/', checkAuth, getEvents);

eventRouter.get('/:eventId', checkAuth, getSingleEvent);

eventRouter.get('/user/:userId', checkAuth, getUserEvents);


eventRouter.post(
'/',
checkAuth,
checkIsAdmin,
upload.single("eventImage"), // ✅ THIS FIXES IMAGE UPLOAD
createEvent
);


eventRouter.patch(
'/:eventId',
checkAuth,
checkIsAdmin,
upload.single("eventImage"), // ✅ THIS FIXES IMAGE UPDATE
updateEvent
);


eventRouter.delete(
'/:eventId',
checkAuth,
checkIsAdmin,
deleteEvent
);


export default eventRouter;