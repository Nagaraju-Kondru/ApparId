import React, { useState } from 'react';
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2, X } from 'lucide-react';
import collegeApi from '../../api/collegeApi';

export default function BulkUploadModal({ isOpen, onClose, onSuccess }) {
  if (!isOpen) return null;

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadingSample, setDownloadingSample] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');

  const handleDownloadSample = async () => {
    setDownloadingSample(true);
    try {
      const res = await collegeApi.downloadSampleCsv();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'apaar_student_upload_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download sample CSV template.');
    } finally {
      setDownloadingSample(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (!selected.name.toLowerCase().endsWith('.csv')) {
        setError('Please select a valid .csv file.');
        setFile(null);
        return;
      }
      setFile(selected);
      setError('');
      setUploadResult(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a CSV file first.');
      return;
    }

    setLoading(true);
    setError('');
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await collegeApi.bulkUpload(formData);
      setUploadResult(res.data);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'CSV upload failed. Please check file formatting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#1F3A5F] text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-[#E08A1E]" />
            <div>
              <h3 className="font-serif font-bold text-base">Bulk Student Data Import (CSV)</h3>
              <p className="text-xs text-slate-300">Upload multiple student records with automated APAAR verification</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5 text-xs">
          {/* Sample CSV Download Helper */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-800">Need the official template?</div>
              <div className="text-slate-500">Columns required: apaar_id, full_name, dob, course, year, email, phone</div>
            </div>
            <button
              type="button"
              onClick={handleDownloadSample}
              disabled={downloadingSample}
              className="px-3 py-1.5 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-[#1F3A5F] font-semibold flex items-center space-x-1.5 transition shrink-0 ml-3"
            >
              <Download className="w-3.5 h-3.5 text-[#E08A1E]" />
              <span>{downloadingSample ? 'Downloading...' : 'Sample CSV'}</span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload Form */}
          {!uploadResult && (
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-[#1F3A5F] transition bg-slate-50/50">
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <label className="cursor-pointer">
                  <span className="font-semibold text-[#1F3A5F] hover:underline">Click to browse file</span>
                  <span className="text-slate-500"> or drag and drop your CSV</span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {file ? (
                  <div className="mt-3 inline-block px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded font-mono font-medium">
                    📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </div>
                ) : (
                  <p className="text-slate-400 mt-1">UTF-8 encoded .csv files up to 5MB</p>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !file}
                  className="px-5 py-2 rounded-lg bg-[#1F3A5F] hover:bg-[#162a45] text-white font-semibold shadow transition disabled:opacity-50"
                >
                  {loading ? 'Processing & Verifying Records...' : 'Start Bulk Verification'}
                </button>
              </div>
            </form>
          )}

          {/* Upload Results Summary & Error Report */}
          {uploadResult && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-emerald-900">
                <div className="flex items-center space-x-2 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Batch Processing Complete</span>
                </div>
                <p className="text-xs text-emerald-800">{uploadResult.message}</p>

                <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                  <div className="bg-white rounded p-2 border border-emerald-200">
                    <div className="font-bold text-base text-slate-800">{uploadResult.created}</div>
                    <div className="text-[10px] text-slate-500 uppercase">Created</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-emerald-200">
                    <div className="font-bold text-base text-emerald-700">{uploadResult.verified}</div>
                    <div className="text-[10px] text-emerald-600 uppercase">Verified</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-emerald-200">
                    <div className="font-bold text-base text-amber-700">{uploadResult.pending}</div>
                    <div className="text-[10px] text-amber-600 uppercase">Pending</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-emerald-200">
                    <div className="font-bold text-base text-red-700">{uploadResult.rejected}</div>
                    <div className="text-[10px] text-red-600 uppercase">Rejected</div>
                  </div>
                </div>
              </div>

              {/* Row-by-row error report if errors occurred */}
              {uploadResult.errors && uploadResult.errors.length > 0 && (
                <div className="space-y-2">
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>Validation &amp; Verification Error Report ({uploadResult.errors.length} failed rows)</span>
                  </div>
                  <div className="border border-red-200 rounded-lg overflow-hidden max-h-48 overflow-y-auto divide-y divide-red-100 bg-red-50/50">
                    {uploadResult.errors.map((item, idx) => (
                      <div key={idx} className="p-2.5 flex items-start space-x-2">
                        <span className="font-mono font-bold text-red-800 shrink-0">Row {item.row}:</span>
                        <span className="font-mono text-slate-600 shrink-0">[{item.apaar_id}]</span>
                        <span className="text-red-700">{item.error}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-[#1F3A5F] hover:bg-[#162a45] text-white font-semibold shadow transition"
                >
                  Done &amp; Refresh Table
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

