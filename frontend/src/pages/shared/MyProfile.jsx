import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import { getProfile, updateProfile } from "../../api/profileService";

export default function MyProfile() {
  const { role } = useOutletContext();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await getProfile(role.toLowerCase());
        setProfile(response.data);
        setFormData({
          fullName: response.data.fullName || "",
          email: response.data.email || "",
          phoneNumber: response.data.phoneNumber || "",
        });
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [role]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateProfile(role.toLowerCase(), formData);

      setProfile(response.data);
      setIsEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading profile...</p>;

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1D2530] dark:text-white">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#657386] dark:text-[#AAB4C2]">
            View and manage your personal information.
          </p>
          {success && <p className="text-sm text-green-600">{success}</p>}
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-[#DAE0E7] bg-white p-5 dark:border-[#374151] dark:bg-[#1F2937]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1D2530] dark:text-white">
            Personal Information
          </h2>

          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setSuccess("");
                setError("");
                setIsEditing(true);
              }}
              className="rounded-lg bg-[#0B81B7] px-4 py-2 text-sm font-medium text-white hover:bg-[#096B98]"
            >
              Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={handleUpdateProfile}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {isEditing ? (
              <>
                <ProfileInput
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                />

                <ProfileInput
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                />

                <ProfileInput
                  label="Phone Number"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                />
              </>
            ) : (
              <>
                <ProfileField label="Full Name" value={profile.fullName} />
                <ProfileField label="Email Address" value={profile.email} />
                <ProfileField
                  label="Phone Number"
                  value={profile.phoneNumber}
                />
                <ProfileField label="Role" value={profile.role} />
              </>
            )}

            {profile.role === "DOCTOR" && (
              <>
                <ProfileField label="Doctor Code" value={profile.doctorCode} />
                <ProfileField
                  label="Qualification"
                  value={profile.qualification}
                />
                <ProfileField
                  label="Department"
                  value={profile.departmentName}
                />
              </>
            )}
          </div>

          {isEditing && (
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    fullName: profile.fullName || "",
                    email: profile.email || "",
                    phoneNumber: profile.phoneNumber || "",
                  });
                  setIsEditing(false);
                  setError("");
                }}
                className="rounded-lg border border-[#DAE0E7] px-4 py-2 text-sm font-medium text-[#657386] dark:border-[#4B5563] dark:text-[#AAB4C2]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#0B81B7] px-4 py-2 text-sm font-medium text-white hover:bg-[#096B98] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function ProfileField({ label, value }) {
  return (
    <div>
      <p className="text-sm text-[#657386] dark:text-[#AAB4C2]">{label}</p>
      <p className="mt-1 font-medium text-[#1D2530] dark:text-white">
        {value || "—"}
      </p>
    </div>
  );
}

function ProfileInput({ label, name, type = "text", value, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm text-[#657386] dark:text-[#AAB4C2]">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-lg border border-[#DAE0E7] bg-white px-3 py-2.5 text-sm text-[#1D2530] outline-none focus:border-[#0B81B7] dark:border-[#4B5563] dark:bg-[#111827] dark:text-white"
      />
    </div>
  );
}
