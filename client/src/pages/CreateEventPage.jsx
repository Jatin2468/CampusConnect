import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Image, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import useEventStore from "../stores/eventStore";
import { useNavigate } from "react-router-dom";
import useProfileStore from "../stores/profileStore";

const CreateEventPage = () => {

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { profileData, getProfile } = useProfileStore();
  const { isCreatingEvent, createNewEvent } = useEventStore();

  const [imagePreview, setImagePreview] = useState(null);
  const [categoryText, setCategoryText] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventImage: "", // base64 image
    category: [],
    location: "",
    date: "",
    club: "",
    registrationUrl: "",
  });

  /* ================= FETCH PROFILE ================= */

  useEffect(() => {
    getProfile();
  }, []);

  /* ================= HANDLE INPUT CHANGE ================= */

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  /* ================= HANDLE IMAGE ================= */

  const handleImageChange = (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const validTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp"
    ];

    if (!validTypes.includes(file.type)) {
      toast.error("Only png, jpg, jpeg, webp allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {

      const base64 = reader.result;

      setImagePreview(base64);

      setFormData(prev => ({
        ...prev,
        eventImage: base64 // send base64 to backend
      }));
    };

    reader.readAsDataURL(file);
  };

  /* ================= CATEGORY ================= */

  const handleAddCategory = () => {

    if (!categoryText.trim()) return;

    setFormData(prev => ({
      ...prev,
      category: [...prev.category, categoryText.trim()]
    }));

    setCategoryText("");
  };

  const handleDeleteCategory = (cat) => {

    setFormData(prev => ({
      ...prev,
      category: prev.category.filter(c => c !== cat)
    }));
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

    if (!formData.eventImage) {
      toast.error("Please select an image");
      return;
    }

    const success = await createNewEvent(formData);

    if (success) {
      navigate("/dashboard");
    }

  };

  /* ================= SAFE CLUB LIST ================= */

  const clubs = profileData?.adminAtClubs || [];

  /* ================= UI ================= */

  return (
    <>
      <Header active="create-event" />

      <main>

        <div className="max-w-5xl mx-auto p-6">

          <div className="bg-white shadow-lg rounded-lg p-6">

            <h2 className="text-2xl font-bold mb-6">
              Create Event
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* IMAGE */}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                hidden
                onChange={handleImageChange}
              />

              <div className="relative w-48">

                <img
                  src={imagePreview || "/assets/images/image_avatar.jpg"}
                  className="h-40 w-48 object-cover rounded border"
                />

                <button
                  type="button"
                  className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 hover:opacity-100"
                  onClick={() => fileInputRef.current.click()}
                >
                  <Image />
                </button>

              </div>

              {/* TITLE */}

              <input
                name="title"
                placeholder="Title"
                value={formData.title}
                onChange={handleChange}
                className="input w-full"
              />

              {/* LOCATION */}

              <input
                name="location"
                placeholder="Location"
                value={formData.location}
                onChange={handleChange}
                className="input w-full"
              />

              {/* DESCRIPTION */}

              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                className="input w-full"
              />

              {/* CATEGORY */}

              <div>

                <input
                  placeholder="Add category"
                  value={categoryText}
                  onChange={(e) => setCategoryText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="input"
                />

                <div className="flex gap-2 mt-2 flex-wrap">

                  {formData.category.map(cat => (
                    <div key={cat} className="badge">
                      {cat}
                      <X
                        size={14}
                        onClick={() => handleDeleteCategory(cat)}
                      />
                    </div>
                  ))}

                </div>

              </div>

              {/* DATE */}

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="input"
              />

              {/* CLUB */}

              <select
                name="club"
                value={formData.club}
                onChange={handleChange}
                className="input"
              >

                <option value="">No Club</option>

                {clubs.map(club => (
                  <option key={club._id} value={club._id}>
                    {club.name}
                  </option>
                ))}

              </select>

              {/* REG URL */}

              <input
                name="registrationUrl"
                placeholder="Registration URL"
                value={formData.registrationUrl}
                onChange={handleChange}
                className="input"
              />

              {/* SUBMIT */}

              <button className="btn btn-primary w-full">

                {isCreatingEvent
                  ? <Loader2 className="animate-spin" />
                  : "Create Event"
                }

              </button>

            </form>

          </div>

        </div>

      </main>

      <Footer />
    </>
  );
};

export default CreateEventPage;