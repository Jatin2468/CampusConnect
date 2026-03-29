import Event from "../models/event.model.js";
import Club from "../models/club.model.js";
import User from "../models/user.model.js";
import { sendEventEmail } from "../utils/event.utils.js";
import cloudinary from "../lib/cloudinary.js";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";


/* ================= CREATE EVENT ================= */

export const createEvent = async (req, res) => {
  try {

    const admin = req.user;
    const data = { ...req.body };

    if (!data.title || !data.date || !data.location) {
      return res.status(400).json({
        success: false,
        message: "title, date and location are required",
      });
    }

    /* upload image from multer */
    if (req.file) {

      const uploadRes = await cloudinary.uploader.upload(
        req.file.path,
        {
          folder: "event_images",
          format: "webp"
        }
      );

      data.eventImageUrl = uploadRes.secure_url;

    }

    /* club validation */
    let club = null;

    if (data.club) {

      club = await Club.findOne({
        _id: data.club,
        "admins.admin": admin._id,
      });

      if (!club) {
        return res.status(404).json({
          success: false,
          message: "Club not found or not authorized",
        });
      }

    } else {

      data.club = null;

    }

    /* slug */
    const titleSlug = slugify(data.title, {
      lower: true,
      strict: true,
    });

    data.titleSlug = `${titleSlug}-${uuidv4().slice(0,8)}`;

    data.author = admin._id;

    /* create event */
    const event = await Event.create(data);

    /* push into club */
    if (club) {
      club.events.push(event._id);
      await club.save();
    }

    /* push into user */
    await User.findByIdAndUpdate(
      admin._id,
      {
        $push: { events: event._id },
      }
    );

    sendEventEmail(event);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      event
    });

  }
  catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};



/* ================= UPDATE EVENT ================= */

export const updateEvent = async (req, res) => {

  try {

    const admin = req.user;

    const { eventId } = req.params;

    const data = { ...req.body };


    const event = await Event.findOne({
      _id: eventId,
      author: admin._id
    });

    if (!event) {

      return res.status(404).json({
        success: false,
        message: "Event not found"
      });

    }


    /* upload new image */
    if (data.eventImage) {

      const uploadRes =
        await cloudinary.uploader.upload(
          data.eventImage,
          {
            folder: "event_images",
            format: "webp"
          }
        );

      data.eventImageUrl =
        uploadRes.secure_url;

    }


    /* delete old image */
    if (data.oldEventImage && data.eventImage) {

      try {

        const parts =
          data.oldEventImage.split("/");

        const publicId =
          parts.slice(-2).join("/")
          .split(".")[0];

        await cloudinary.uploader.destroy(publicId);

      }
      catch {}

    }


    /* club update */
    if (data.club) {

      await Club.updateMany(
        {},
        {
          $pull: { events: eventId }
        }
      );

      await Club.findByIdAndUpdate(
        data.club,
        {
          $addToSet: { events: eventId }
        }
      );

    }
    else {

      await Club.updateMany(
        {},
        {
          $pull: { events: eventId }
        }
      );

      data.club = null;

    }


    /* slug update */
    if (data.title) {

      const slug =
        slugify(data.title, {
          lower: true,
          strict: true
        });

      data.titleSlug =
        `${slug}-${uuidv4().slice(0,8)}`;

    }


    delete data.eventImage;
    delete data.oldEventImage;


    /* UPDATE EVENT */
    const updatedEvent =
      await Event.findByIdAndUpdate(
        eventId,
        data,
        { new: true }
      )
      .populate("author", "name profileImageUrl")
      .populate("club", "name clubImageUrl");


    res.json({
      success: true,
      message: "Event updated successfully",
      event: updatedEvent
    });

  }
  catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};



/* ================= GET ALL EVENTS ================= */

export const getEvents = async (req, res) => {

  try {

    const events =
      await Event.find({})
      .populate("author", "name profileImageUrl")
      .populate("club", "name clubImageUrl")
      .sort({ createdAt: -1 });


    res.json({
      success: true,
      events
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};



/* ================= GET SINGLE EVENT ================= */

export const getSingleEvent = async (req, res) => {

  try {

    const { eventId } = req.params;

    const event =
      await Event.findById(eventId)
      .populate("author", "name profileImageUrl")
      .populate("club", "name clubImageUrl");


    if (!event) {

      return res.status(404).json({
        success: false,
        message: "Event not found"
      });

    }


    res.json({
      success: true,
      event
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};



/* ================= GET USER EVENTS ================= */

export const getUserEvents = async (req, res) => {

  try {

    const { userId } = req.params;

    const events =
      await Event.find({
        author: userId
      })
      .populate("author", "name profileImageUrl")
      .populate("club", "name clubImageUrl")
      .sort({ createdAt: -1 });


    res.json({
      success: true,
      events
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};



/* ================= DELETE EVENT ================= */

export const deleteEvent = async (req, res) => {

  try {

    const { eventId } = req.params;

    const admin = req.user;

    const event =
      await Event.findOne({
        _id: eventId,
        author: admin._id
      });

    if (!event) {

      return res.status(404).json({
        success: false,
        message: "Event not found"
      });

    }


    if (event.eventImageUrl) {

      try {

        const parts =
          event.eventImageUrl.split("/");

        const publicId =
          parts.slice(-2).join("/")
          .split(".")[0];

        await cloudinary.uploader.destroy(publicId);

      }
      catch {}

    }


    await Club.updateMany(
      {},
      {
        $pull: { events: eventId }
      }
    );


    await User.findByIdAndUpdate(
      admin._id,
      {
        $pull: { events: eventId }
      }
    );


    await Event.findByIdAndDelete(eventId);


    res.json({
      success: true,
      message: "Event deleted successfully"
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};