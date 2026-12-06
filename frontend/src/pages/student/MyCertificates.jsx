
import React, { useEffect, useState } from "react";
import api from "../../api";
import "./MyCertificates.css";
const MyCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState("");

  // Fetch student's certificates
  const fetchCertificates = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/certificates/my-certificates");

      const data = response.data;

      setCertificates(
        Array.isArray(data)
          ? data
          : data.certificates || data.data || []
      );
    } catch (err) {
      console.error("Fetch certificates error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load certificates. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  // Download certificate PDF
  const handleDownload = async (certificate) => {
    try {
      setDownloadingId(certificate._id);

      const response = await api.get(
        `/certificates/${certificate._id}/download`,
        {
          responseType: "blob",
        }
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Certificate-${certificate.certificateId || certificate._id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Certificate download error:", err);
      alert("Certificate download failed. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">Loading your certificates...</p>
      </div>
    );
  }

  return (
    <div className="certificates-page min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
    
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              My Certificates
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View and download your course completion certificates.
            </p>
          </div>

          <button
            onClick={fetchCertificates}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Certificate Count */}
        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Certificates</p>
          <h2 className="mt-1 text-3xl font-bold text-indigo-600">
            {certificates.length}
          </h2>
        </div>

        {/* Certificate List */}
        {certificates.length === 0 ? (
          <div className="rounded-xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl">🏆</div>

            <h2 className="text-xl font-semibold text-gray-800">
              No Certificates Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Complete all lessons and pass all published quizzes in a course
              to become eligible for your certificate.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {certificates.map((certificate) => (
              <div
                key={certificate._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Card Header */}
                <div className="flex items-center gap-4 bg-indigo-50 p-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-3xl">
                    🏆
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-800">
                      Course Completed
                    </h3>
                    <p className="text-sm text-indigo-600">
                      Certificate of Completion
                    </p>
                  </div>
                </div>

                {/* Certificate Details */}
                <div className="space-y-3 p-5">
                  <div>
                    <p className="text-xs text-gray-500">Course Name</p>
                    <h3 className="font-semibold text-gray-800">
                      {certificate.courseName ||
                        certificate.course?.title ||
                        "Course"}
                    </h3>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Student Name</p>
                    <p className="font-medium text-gray-700">
                      {certificate.studentName || "Student"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Instructor</p>
                    <p className="font-medium text-gray-700">
                      {certificate.instructorName || "Instructor"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Completion Date</p>
                    <p className="font-medium text-gray-700">
                      {certificate.completionDate
                        ? new Date(
                            certificate.completionDate
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Certificate ID</p>
                    <p className="break-all font-mono text-sm text-gray-700">
                      {certificate.certificateId}
                    </p>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownload(certificate)}
                    disabled={downloadingId === certificate._id}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {downloadingId === certificate._id
                      ? "Downloading..."
                      : "↓ Download Certificate PDF"}
                  </button>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
};

export default MyCertificates;
