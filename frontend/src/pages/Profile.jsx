import React, { useEffect, useState } from "react";
import api from "../api";

function Profile() {

    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    async function getProfile() {

        try {
            const res = await api.get("/profile");
            setProfile(res.data);
            setError("");

        } catch (err) {
            setError("Unable to load your profile.");
        }
    }

    useEffect(() => {
        getProfile();
    }, []);

    function handleChange(e) {

        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    }

    async function updateProfile(e) {

        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);

        try {

            await api.put("/profile", {
                name: profile.name,
                email: profile.email
            });

            localStorage.setItem("name", profile.name);

            window.dispatchEvent(new Event("auth-change"));

            setSuccess("Profile updated successfully!");

        } catch (err) {

            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to update profile."
            );

        } finally {
            setSaving(false);
        }
    }

    if (!profile) {
        return (
            <div className="container page-section">
                {error || "Loading profile..."}
            </div>
        );
    }

    return (
        <div className="container page-section">

            <div className="profile-card">

                <div className="profile-avatar">
                    {profile.name?.charAt(0).toUpperCase()}
                </div>

                <h2>{profile.name}</h2>

                <p className="profile-role">
                    {profile.role}
                </p>

                <hr />

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                <form onSubmit={updateProfile}>

                    <div className="mb-3">
                        <label>Full Name</label>

                        <input
                            type="text"
                            name="name"
                            className="form-control"
                            value={profile.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            value={profile.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label>Role</label>

                        <input
                            type="text"
                            className="form-control"
                            value={profile.role}
                            readOnly
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-purple w-100"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Update Profile"}
                    </button>

                </form>

            </div>

        </div>
    );
}

export default Profile;