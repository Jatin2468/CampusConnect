import React, { useEffect, useState } from "react";
import useEventStore from "../stores/eventStore";
import { Edit, Loader2, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Events = ({ userId }) => {

  const navigate = useNavigate();

  const {
    events,
    isEventsFetched,
    getUserEvents,
    isDeletingEvent,
    deleteEvent,
    setEvents,
  } = useEventStore();

  const [deletingEventId, setDeletingEventId] = useState(null);


  /* FETCH EVENTS */
  useEffect(() => {

    if (userId) {

      getUserEvents(userId);

    }

  }, [userId]);


  /* EDIT EVENT */
  const handleEventEdit = (e, eventId) => {

    e.preventDefault();
    e.stopPropagation();

    navigate(`/events/edit/${eventId}`);

  };


  /* DELETE EVENT */
  const handleEventDelete = async (e, eventId) => {

    e.preventDefault();
    e.stopPropagation();

    setDeletingEventId(eventId);

    await deleteEvent(eventId);

    setEvents(
      events.filter(
        (event) => event._id !== eventId
      )
    );

    setDeletingEventId(null);

  };


  /* IMAGE FALLBACK HANDLER */
const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = "/assets/images/image_avatar.jpg";
};

<img
  src={
    event.eventImageUrl && event.eventImageUrl !== ""
      ? event.eventImageUrl
      : "/assets/images/image_avatar.jpg"
  }
  onError={handleImageError}
  alt={event.title}
  className="w-full h-48 object-cover"
  loading="lazy"
/>


  return (

    <div className="relative min-h-[65vh]">

      {isEventsFetched ? (

        events && events.length > 0 ? (

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {events.map((event) => (

              <li
                key={event._id}
                className="bg-primary-50 shadow-md rounded-md overflow-hidden border border-primary-300 hover:shadow-lg transition"
              >

                <Link to={`/events/${event._id}`}>

                  {/* EVENT IMAGE */}
                  <img
                    src={
                      event.eventImageUrl
                        ? event.eventImageUrl
                        : "/image_avatar.jpg"
                    }
                    onError={handleImageError}
                    alt={event.title}
                    className="w-full h-48 object-cover"
                  />
                  {/* EVENT CONTENT */}
                  <div className="flex flex-col gap-3 p-4">
                    <h2 className="text-xl font-bold text-primary-500">
                      {event.title}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {event.description
                        ? event.description.length > 80
                          ? event.description.slice(0, 80) + "..."
                          : event.description
                        : "No description"}
                    </p>
                    {/* LOCATION */}
                    <p className="text-sm text-gray-500">
                      📍 {event.location || "No location"}
                    </p>

                    {/* BUTTONS */}
                    <div className="flex gap-2">

                      <button
                        onClick={(e) =>
                          handleEventEdit(e, event._id)
                        }
                        className="flex items-center gap-2 px-3 py-1 text-sm bg-primary-500 text-white rounded hover:bg-primary-300"
                      >

                        Edit

                        <Edit size={16} />

                      </button>


                      <button
                        onClick={(e) =>
                          handleEventDelete(e, event._id)
                        }
                        className="flex items-center gap-2 px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-400"
                      >

                        {isDeletingEvent &&
                        deletingEventId === event._id
                          ? "Deleting..."
                          : "Delete"}


                        {isDeletingEvent &&
                        deletingEventId === event._id ? (

                          <Loader2 size={16} className="animate-spin" />

                        ) : (

                          <Trash2 size={16} />

                        )}

                      </button>

                    </div>

                  </div>

                </Link>

              </li>

            ))}

          </ul>

        ) : (

          <div className="flex justify-center items-center h-40">

            <h3 className="text-gray-500 text-lg">

              No Events Found

            </h3>

          </div>

        )

      ) : (

        <div className="absolute inset-0 flex justify-center items-center">

          <Loader2
            className="animate-spin text-primary-500"
            size={40}
          />

        </div>

      )}

    </div>

  );

};

export default Events;