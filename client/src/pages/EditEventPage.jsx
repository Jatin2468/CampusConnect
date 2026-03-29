import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Image, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import useEventStore from "../stores/eventStore";
import { useNavigate, useParams } from "react-router-dom";
import useProfileStore from "../stores/profileStore";

const EditEventPage = () => {

  const { eventId } = useParams();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const {
    event,
    isEventFetched,
    getSingleEvent,
    isUpdatingEvent,
    updateEvent,
  } = useEventStore();

  const {
    profileData,
    getProfile,
    isProfileFetched
  } = useProfileStore();

  const [categoryText, setCategoryText] = useState("");

  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({

    title: "",
    description: "",
    eventImage: "",
    category: [],
    location: "",
    date: "",
    club: "",
    registrationUrl: "",
    oldEventImage: ""

  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {

    getProfile();

    getSingleEvent(eventId);

  }, [eventId]);

  /* ================= SET EVENT DATA ================= */

  useEffect(() => {

    if (event && event._id === eventId) {

      setFormData({

        title: event.title || "",

        location: event.location || "",

        description: event.description || "",

        date: event.date
          ? event.date.split("T")[0]
          : "",

        category: event.category || [],

        registrationUrl: event.registrationUrl || "",

        club: event.club?._id || "",

        oldEventImage: event.eventImageUrl || ""

      });

      setImagePreview(event.eventImageUrl || null);

    }

  }, [event, eventId]);

  /* ================= HANDLE INPUT ================= */

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };

  /* ================= HANDLE IMAGE ================= */

  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

      toast.error("Please select an image file!");

      return;

    }

    if (file.size > 2 * 1024 * 1024) {

      toast.error("Image must be less than 2MB");

      return;

    }

    const reader = new FileReader();

    reader.onloadend = () => {

      setImagePreview(reader.result);

      setFormData({

        ...formData,

        eventImage: reader.result

      });

    };

    reader.readAsDataURL(file);

  };

  /* ================= CATEGORY ================= */

  const handleAddCategory = () => {

    if (!categoryText.trim()) return;

    setFormData({

      ...formData,

      category: [...formData.category, categoryText.trim()]

    });

    setCategoryText("");

  };

  const handleDeleteCategory = (cat) => {

    setFormData({

      ...formData,

      category: formData.category.filter(
        c => c !== cat
      )

    });

  };

  /* ================= VALIDATION ================= */

  const validateForm = () => {

    if (!formData.title.trim()) {

      toast.error("Title required");

      return false;

    }

    if (!formData.location.trim()) {

      toast.error("Location required");

      return false;

    }

    if (!formData.date) {

      toast.error("Date required");

      return false;

    }

    return true;

  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!validateForm()) return;

    await updateEvent(eventId, formData);

    navigate("/dashboard", {
      state: { activeTab: "events" }
    });

  };

  /* ================= UI ================= */

  return (

    <>
      <Header />

      <main>

        <div className="w-full max-w-[72rem] mx-auto py-10 px-6 lg:px-10">

          <div className="p-8 bg-primary-50 shadow-lg rounded-md border">

            <h2 className="text-2xl font-semibold mb-6 text-primary-500">
              Edit Event
            </h2>

            {!isEventFetched ? (

              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin size-8 text-primary-500"/>
              </div>

            ) : (

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                {/* FILE INPUT */}
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {/* TITLE + LOCATION */}
                <div className="grid sm:grid-cols-2 gap-4">

                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Title"
                    className="input"
                    required
                  />

                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Location"
                    className="input"
                    required
                  />

                </div>

                {/* IMAGE + DESCRIPTION */}
                <div className="grid sm:grid-cols-7 gap-4">

                  <div className="sm:col-span-3 relative group">

                    <img
                      src={
                        imagePreview ||
                        "/assets/images/image_avatar.jpg"
                      }
                      alt="Event"
                      className="w-full h-44 object-cover border rounded-md"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="hidden group-hover:flex absolute inset-0 justify-center items-center bg-black/40 text-white"
                    >
                      <Image className="size-5 mr-2"/>
                      Change Image
                    </button>

                  </div>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Description"
                    className="input sm:col-span-4"
                  />

                </div>

                {/* CATEGORY + DATE */}
                <div className="grid sm:grid-cols-2 gap-4">

                  <div>

                    <input
                      value={categoryText}
                      onChange={(e)=>setCategoryText(e.target.value)}
                      placeholder="Category"
                      className="input"
                    />

                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="btn btn-primary mt-2"
                    >
                      Add Category
                    </button>

                    <div className="flex flex-wrap gap-2 mt-2">

                      {formData.category.map(cat=>(
                        <span key={cat} className="badge">
                          {cat}
                          <X
                            className="size-4 ml-1 cursor-pointer"
                            onClick={()=>handleDeleteCategory(cat)}
                          />
                        </span>
                      ))}

                    </div>

                  </div>

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="input"
                    required
                  />

                </div>

                {/* CLUB + URL */}
                <div className="grid sm:grid-cols-2 gap-4">

                  <select
                    name="club"
                    value={formData.club}
                    onChange={handleChange}
                    className="input"
                  >

                    <option value="">No Club</option>

                    {profileData?.adminAtClubs?.map(club=>(
                      <option key={club._id} value={club._id}>
                        {club.name}
                      </option>
                    ))}

                  </select>

                  <input
                    name="registrationUrl"
                    value={formData.registrationUrl}
                    onChange={handleChange}
                    placeholder="Registration URL"
                    className="input"
                  />

                </div>

                {/* SUBMIT */}
                <button className="btn btn-primary">

                  {isUpdatingEvent
                    ? "Updating..."
                    : "Update Event"}

                </button>

              </form>

            )}

          </div>

        </div>

      </main>

      <Footer />

    </>
  );

};

export default EditEventPage;