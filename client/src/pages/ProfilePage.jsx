import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import useProfileStore from "../stores/profileStore";
import { Link } from "react-router-dom";
import UpdateProfileModal from "../components/UpdateProfileModal";
import { Loader2 } from "lucide-react";

const ProfilePage = () => {

  const {
    profileData,
    getProfile,
    isProfileFetched
  } = useProfileStore();

  const [showUpdateProfileModal, setShowUpdateProfileModal] = useState(false);

  useEffect(() => {
    getProfile();
  }, []);

  const handleClick = () => {
    setShowUpdateProfileModal(false);
  };

  /* ================= SAFE DATA ================= */

  const attendedEvents = profileData?.attendedEvents || [];
  const hostedEvents = profileData?.events || [];
  const adminClubs = profileData?.adminAtClubs || [];
  const followingClubs = profileData?.followingClubs || [];

  return (
    <>
      <Header active="profile" />

      <main>

        <section className="w-full max-w-[72rem] py-8 px-6 mx-auto lg:px-10">

          <div className="bg-primary-50 rounded-md shadow-md border min-h-[65vh] relative">

            {isProfileFetched ? (

              <div className="grid grid-cols-1 md:grid-cols-3">

                {/* ================= LEFT ================= */}

                <div className="md:col-span-2 px-6 pt-6 pb-0 md:py-6 flex flex-col gap-6">

                  {/* PROFILE CARD */}

                  <div className="flex flex-col sm:flex-row gap-4 justify-between border p-3 rounded">

                    <div className="flex gap-4 items-center">

                      <img
                        className="w-20 h-20 object-cover rounded-full border"
                        src={
                          profileData?.profileImageUrl ||
                          "/assets/images/avatar.png"
                        }
                        alt="Profile"
                      />

                      <div>
                        <h3 className="text-lg font-semibold text-primary-500">
                          Name: {profileData?.name || "User"}
                        </h3>

                        <p>Email: {profileData?.email || "-"}</p>

                        <p className="text-sm">
                          Department: {profileData?.department || "-"}
                        </p>
                      </div>

                    </div>

                    <button
                      onClick={() => setShowUpdateProfileModal(true)}
                      className="bg-primary-500 text-white px-3 py-1.5 rounded-md hover:bg-primary-300"
                    >
                      EDIT
                    </button>

                  </div>

                  {/* ================= EVENTS ================= */}

                  {profileData?.role === "student" ? (

                    <EventList
                      title="Attended Events"
                      events={attendedEvents}
                    />

                  ) : (

                    <EventList
                      title="Hosted Events"
                      events={hostedEvents}
                    />

                  )}

                  {/* ================= ADMIN CLUBS ================= */}

                  {profileData?.role === "admin" && adminClubs.length > 0 && (

                    <div>

                      <h3 className="text-primary-500 font-semibold mb-2">
                        Clubs Admin
                      </h3>

                      <ul className="flex flex-col gap-2">

                        {adminClubs.map((club, index) => (

                          <li key={club?._id || index}>

                            <Link
                              to={`/clubs/${club?._id}`}
                              className="border p-3 rounded flex gap-3"
                            >

                              <img
                                className="w-14 h-14 rounded-full object-cover"
                                src={
                                  club?.clubImageUrl ||
                                  "/assets/images/image_avatar.jpg"
                                }
                                alt=""
                              />

                              <div>

                                <h4 className="font-semibold">
                                  {club?.name || "Club"}
                                </h4>

                                <p className="text-sm text-gray-500">
                                  {(club?.description || "").slice(0, 80)}
                                </p>

                              </div>

                            </Link>

                          </li>

                        ))}

                      </ul>

                    </div>

                  )}

                </div>

                {/* ================= RIGHT ================= */}

                <div className="px-6 py-6 border-l">

                  <h3 className="text-primary-500 font-semibold mb-2">
                    Following Clubs
                  </h3>

                  {followingClubs.length > 0 ? (

                    <ul className="flex flex-col gap-2">

                      {followingClubs.map((club, index) => (

                        <li key={club?._id || index}>

                          <Link
                            to={`/clubs/${club?._id}`}
                            className="border p-3 rounded flex gap-3"
                          >

                            <img
                              className="w-14 h-14 rounded-full object-cover"
                              src={
                                club?.clubImageUrl ||
                                "/assets/images/image_avatar.jpg"
                              }
                              alt=""
                            />

                            <div>

                              <h4 className="font-semibold">
                                {club?.name || "Club"}
                              </h4>

                              <p className="text-sm text-gray-500">
                                {(club?.description || "").slice(0, 100)}
                              </p>

                            </div>

                          </Link>

                        </li>

                      ))}

                    </ul>

                  ) : (

                    <p>No Clubs Followed Yet</p>

                  )}

                </div>

              </div>

            ) : (

              <div className="absolute inset-0 flex items-center justify-center">

                <Loader2 className="size-10 animate-spin text-primary-500" />

              </div>

            )}

          </div>

        </section>

        {showUpdateProfileModal && (
          <UpdateProfileModal handleClick={handleClick} />
        )}

      </main>

      <Footer />

    </>
  );
};


/* ================= EVENT LIST COMPONENT ================= */

const EventList = ({ title, events }) => {

  return (

    <div>

      <h3 className="text-primary-500 font-semibold mb-2">
        {title}
      </h3>

      {events.length > 0 ? (

        <ul className="flex flex-col gap-2">

          {events.map((event, index) => (

            <li key={event?._id || index}>

              <Link
                to={`/events/${event?._id}`}
                className="border p-3 rounded flex gap-3"
              >

                <img
                  className="w-14 h-14 rounded-full object-cover"
                  src={
                    event?.eventImageUrl ||
                    "/assets/images/image_avatar.jpg"
                  }
                  alt=""
                />

                <div>

                  <h4 className="font-semibold">
                    {event?.title || "Event"}
                  </h4>

                  <p className="text-sm text-gray-500">
                    {(event?.description || "").slice(0, 80)}
                  </p>

                </div>

              </Link>

            </li>

          ))}

        </ul>

      ) : (

        <p>No Events Yet</p>

      )}

    </div>

  );

};

export default ProfilePage;