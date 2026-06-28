"use client";

import { useState } from "react";
import { WASTE_CATEGORIES } from "@/lib/categories";
import { supabase } from "@/lib/supabase";

export default function WasteForm({ onLogged }) {
  const [category, setCategory] = useState("Plastic");
  const [weight, setWeight] = useState("");

  // Geolocation state: idle | locating | ok | denied | error
  const [geoStatus, setGeoStatus] = useState("idle");
  const [coords, setCoords] = useState(null);

  // Image upload (bonus): proof of disposal
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  // Capture the user's real location via the browser Geolocation API.
  function captureLocation() {
    setMessage(null);

    if (!("geolocation" in navigator)) {
      setGeoStatus("error");
      setMessage({
        type: "error",
        text: "Your browser does not support geolocation.",
      });
      return;
    }

    setGeoStatus("locating");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGeoStatus("ok");
      },
      (error) => {
        // Graceful handling of the "Deny" case and other failures.
        if (error.code === error.PERMISSION_DENIED) {
          setGeoStatus("denied");
          setMessage({
            type: "error",
            text: "Location access was denied. EcoAudit needs your location to verify the entry. Please enable location and try again.",
          });
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoStatus("error");
          setMessage({
            type: "error",
            text: "Your location could not be determined. Try again outdoors or check your device settings.",
          });
        } else if (error.code === error.TIMEOUT) {
          setGeoStatus("error");
          setMessage({
            type: "error",
            text: "Locating timed out. Please try capturing your location again.",
          });
        } else {
          setGeoStatus("error");
          setMessage({ type: "error", text: "Could not capture location." });
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  // Upload image to Supabase Storage (bonus). Returns a public URL or null.
  async function uploadImage() {
    if (!imageFile) return null;
    const ext = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("proof-images")
      .upload(fileName, imageFile);

    if (error) {
      throw new Error("Image upload failed: " + error.message);
    }

    const { data } = supabase.storage
      .from("proof-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function handleSubmit() {
    setMessage(null);

    // Validate weight
    const weightNum = Number(weight);
    if (!weightNum || weightNum <= 0) {
      setMessage({ type: "error", text: "Enter a valid weight in kg." });
      return;
    }

    // Enforce the anti-fraud rule: no location, no submission.
    if (geoStatus !== "ok" || !coords) {
      setMessage({
        type: "error",
        text: "Please capture your location before logging the entry.",
      });
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        imageUrl = await uploadImage();
      }

      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          weight: weightNum,
          latitude: coords.latitude,
          longitude: coords.longitude,
          image_url: imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save log.");
      }

      // Reset form and notify parent to refresh the dashboard.
      setMessage({ type: "success", text: "Waste entry logged and verified." });
      setWeight("");
      setImageFile(null);
      setImagePreview(null);
      setCoords(null);
      setGeoStatus("idle");
      if (onLogged) onLogged(data.log);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="panel">
      <div className="panel-body">
        {/* Category */}
        <div className="field">
          <label>Waste category</label>
          <div className="chips">
            {WASTE_CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.value}
                className={`chip ${category === c.value ? "active" : ""}`}
                onClick={() => setCategory(c.value)}
              >
                <span
                  className="swatch"
                  style={{ background: c.color }}
                />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Weight */}
        <div className="field">
          <label>Weight (kg)</label>
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="e.g. 2.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>

        {/* Geolocation */}
        <div className="field">
          <label>Verified location (anti-fraud)</label>
          <div className="btn-row">
            <button
              type="button"
              className="btn-ghost"
              onClick={captureLocation}
              disabled={geoStatus === "locating"}
            >
              {geoStatus === "locating"
                ? "Locating…"
                : geoStatus === "ok"
                ? "Re-capture location"
                : "Capture my location"}
            </button>
          </div>

          {geoStatus === "idle" && (
            <div className="geo-box">
              <span className="geo-icon">⊙</span>
              Location not captured yet.
            </div>
          )}
          {geoStatus === "locating" && (
            <div className="geo-box">
              <span className="geo-icon">⟳</span>
              Reading GPS signal…
            </div>
          )}
          {geoStatus === "ok" && coords && (
            <div className="geo-box ok">
              <span className="geo-icon">◉</span>
              {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
            </div>
          )}
          {(geoStatus === "denied" || geoStatus === "error") && (
            <div className="geo-box err">
              <span className="geo-icon">⚠</span>
              {geoStatus === "denied"
                ? "Permission denied — enable location to continue."
                : "Location unavailable — try again."}
            </div>
          )}
        </div>

        {/* Image upload (bonus) */}
        <div className="field">
          <label>Proof of disposal (optional)</label>
          <label className="file-drop">
            {imageFile ? "Change photo" : "Tap to upload a photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </label>
          {imagePreview && (
            <div className="file-preview">
              <img src={imagePreview} alt="Proof preview" />
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="button"
          className="btn accent"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? "Logging…" : "Submit waste log"}
        </button>

        {message && (
          <div className={`form-msg ${message.type}`}>{message.text}</div>
        )}
      </div>
    </div>
  );
}
