import React, { useRef, useState } from "react";
import useAuthStore from "../stores/authStore";
import {
  Eye,
  EyeOff,
  Plus,
  KeyRound,
  Shield
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { departments } from "../utils/constant";

const SignUpPage = () => {

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    department: "CSE", // ✅ FIXED DEFAULT
    role: "student",
    profileImage: "",
    secret: "", // ✅ for admin
  });

  const [imagePreview, setImagePreview] = useState(null);

  const fileInputRef = useRef(null);

  const { isUserAuthenticating, signup } = useAuthStore();

  /* ================= IMAGE HANDLER ================= */

  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file!");
      return;
    }

    const validTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp"
    ];

    if (!validTypes.includes(file.type)) {
      toast.error("Only png, jpg, jpeg, webp allowed!");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      setImagePreview(reader.result);

      setFormData({
        ...formData,
        profileImage: reader.result
      });

    };

    reader.readAsDataURL(file);

  };

  /* ================= VALIDATION ================= */

  const validateForm = () => {

    if (!formData.name.trim())
      return toast.error("Name is required");

    if (formData.name.length < 3)
      return toast.error("Name must be at least 3 characters");

    if (!formData.email.trim())
      return toast.error("Email is required");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      return toast.error("Invalid email format");

    if (!formData.password)
      return toast.error("Password is required");

    if (formData.password.length < 6)
      return toast.error("Password must be at least 6 characters");

    if (!departments.includes(formData.department))
      return toast.error("Invalid department");

    if (formData.role === "admin" && !formData.secret.trim())
      return toast.error("Admin secret key is required");

    return true;
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = (e) => {

    e.preventDefault();

    if (validateForm()) {

      signup({
        ...formData,
        department: formData.department.trim(),
        secret: formData.secret.trim()
      });

    }

  };

  /* ================= UI ================= */

  return (

    <div className="relative flex justify-center items-center min-h-screen px-6 py-10">

      {/* Background */}
      <div className="absolute inset-0 bg-[url('/assets/images/hero.png')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/60"/>
      </div>

      {/* Card */}
      <div className="relative w-full max-w-xl bg-white rounded-lg shadow-md p-8 z-10">

        <div className="text-center mb-4">

          <img
            src="/assets/images/logo.png"
            alt="logo"
            className="w-20 mx-auto"
          />

          <h2 className="text-2xl font-bold mt-2">
            Create new account
          </h2>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Image */}
          <input
            ref={fileInputRef}
            type="file"
            hidden
            onChange={handleImageChange}
          />

          <div className="flex justify-center">

            <div className="relative">

              <img
                src={imagePreview || "/assets/images/avatar.png"}
                className="w-24 h-24 rounded-full border"
                alt="profile"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="absolute bottom-0 right-0 bg-blue-600 text-white p-1 rounded-full"
              >
                <Plus size={16}/>
              </button>

            </div>

          </div>

          {/* Name */}
          <input
            type="text"
            placeholder="Name"
            className="input w-full"
            value={formData.name}
            onChange={(e)=>
              setFormData({...formData,name:e.target.value})
            }
          />

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            className="input w-full"
            value={formData.email}
            onChange={(e)=>
              setFormData({...formData,email:e.target.value})
            }
          />

          {/* Password */}
          <div className="relative">

            <input
              type={showPassword ? "text":"password"}
              placeholder="Password"
              className="input w-full"
              value={formData.password}
              onChange={(e)=>
                setFormData({...formData,password:e.target.value})
              }
            />

            <button
              type="button"
              className="absolute right-3 top-2"
              onClick={()=>setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff/> : <Eye/>}
            </button>

          </div>

          {/* Department */}
          <select
            className="input w-full"
            value={formData.department}
            onChange={(e)=>
              setFormData({...formData,department:e.target.value})
            }
          >
            {departments.map(dep=>(
              <option key={dep} value={dep}>
                {dep}
              </option>
            ))}
          </select>

          {/* Role */}
          <select
            className="input w-full"
            value={formData.role}
            onChange={(e)=>
              setFormData({...formData,role:e.target.value})
            }
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>

          {/* ADMIN SECRET FIELD */}
          {formData.role === "admin" && (

            <div className="relative">

              <KeyRound className="absolute left-2 top-2 text-gray-500"/>

              <input
                type="text"
                placeholder="Enter admin secret key"
                className="input w-full pl-8"
                value={formData.secret}
                onChange={(e)=>
                  setFormData({...formData,secret:e.target.value})
                }
              />

            </div>

          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={isUserAuthenticating}
          >
            {isUserAuthenticating
              ? "Creating..."
              : "Create Account"}
          </button>

        </form>

        <p className="text-center mt-4">

          Already have an account?

          <Link
            to="/login"
            className="text-blue-600 ml-1"
          >
            Login
          </Link>

        </p>

      </div>

    </div>

  );

};

export default SignUpPage;