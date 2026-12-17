import React, { useState, useRef } from 'react';
import { upload as uploadToBlob } from '@vercel/blob/client';
import {
  Upload,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  Sparkles,
  Image as ImageIcon,
  FileText,
  RotateCcw
} from 'lucide-react';

const FOCAL_OPTIONS = [
  { label: 'Portrait Top (Faces)', value: 'center 20%' },
  { label: 'Center', value: 'center center' },
  { label: 'Upper Left', value: '25% 25%' },
  { label: 'Upper Right', value: '75% 25%' },
  { label: 'Lower Center', value: 'center 78%' }
];

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CmsPage({ cms, onCmsUpdated, onBackToSite }) {
  const [activeTab, setActiveTab] = useState('photos');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [replaceDefaults, setReplaceDefaults] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [dimensions, setDimensions] = useState({});
  const [draftContent, setDraftContent] = useState(() => ({
    preHome: { ...cms.preHome },
    heroCarouselCaption: cms.heroCarouselCaption,
    dreamsSection: {
      heading: cms.dreamsSection.heading,
      items: cms.dreamsSection.items.map((item) => ({ ...item }))
    },
    seasonsSection: { ...cms.seasonsSection },
    closingSection: { ...cms.closingSection }
  }));
  const [savingText, setSavingText] = useState(false);

  const fileInputRef = useRef(null);
  const hasDefaultPhotos = cms.photos.some((p) => p.isDefault);

  const notify = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleFilesUpload = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    setUploading(true);
    try {
      const shouldReplace = hasDefaultPhotos && replaceDefaults;

      if (cms.storageMode === 'blob') {
        const uploadedItems = [];
        for (const file of files) {
          const safeName = `stuti-photos/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
          const blob = await uploadToBlob(safeName, file, {
            access: 'public',
            handleUploadUrl: '/api/blob-upload'
          });
          uploadedItems.push({
            url: blob.url,
            originalName: file.name,
            sizeBytes: file.size
          });
        }
        const regRes = await fetch('/api/photos/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: uploadedItems,
            replaceDefaults: shouldReplace,
            focalPoint: 'center 20%'
          })
        });
        if (!regRes.ok) throw new Error('Could not register uploaded photos');
        const regData = await regRes.json();
        onCmsUpdated({ ...cms, photos: regData.photos });
      } else {
        const formData = new FormData();
        formData.append('replaceDefaults', String(shouldReplace));
        formData.append('focalPoint', 'center 20%');
        files.forEach((file) => formData.append('photos', file));

        const res = await fetch('/api/photos', {
          method: 'POST',
          body: formData
        });
        if (!res.ok) throw new Error('Upload failed');
        const data = await res.json();
        onCmsUpdated({ ...cms, photos: data.photos });
      }

      notify(`Uploaded ${files.length} high-resolution photo${files.length > 1 ? 's' : ''}.`);
    } catch (err) {
      notify(err.message || 'Could not upload photos.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeletePhoto = async (id) => {
    const res = await fetch(`/api/photos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      onCmsUpdated({ ...cms, photos: data.photos });
      notify('Photo removed.');
    }
  };

  const handleUpdatePhoto = async (id, patch) => {
    const res = await fetch(`/api/photos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
    if (res.ok) {
      const data = await res.json();
      onCmsUpdated({ ...cms, photos: data.photos });
    }
  };

  const handleMovePhoto = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= cms.photos.length) return;
    const next = [...cms.photos];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);

    onCmsUpdated({ ...cms, photos: next });
    await fetch('/api/photos/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: next.map((p) => p.id) })
    });
  };

  const handleRestoreDefaults = async () => {
    const res = await fetch('/api/photos/restore-defaults', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      onCmsUpdated({ ...cms, photos: data.photos });
      notify('Sample dream photos restored.');
    }
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setSavingText(true);
    try {
      const res = await fetch('/api/cms/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftContent)
      });
      if (!res.ok) throw new Error('Could not save changes');
      const updated = await res.json();
      onCmsUpdated(updated);
      notify('Tribute copy saved.');
    } catch (err) {
      notify(err.message || 'Save failed.');
    } finally {
      setSavingText(false);
    }
  };

  return (
    <div className="cms-shell">
      <header className="cms-header">
        <div className="cms-header__left">
          <button type="button" className="cms-back-btn" onClick={onBackToSite}>
            <ArrowLeft size={16} />
            <span>View Live Tribute</span>
          </button>
          <div>
            <h1 className="cms-title">Stuti Tribute Studio</h1>
            <p className="cms-subtitle">
              Upload full-resolution photos & curate every word of her birthday page
            </p>
          </div>
        </div>

        <div className="cms-tabs">
          <button
            type="button"
            className={`cms-tab ${activeTab === 'photos' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('photos')}
          >
            <ImageIcon size={16} />
            <span>Photos ({cms.photos.length})</span>
          </button>
          <button
            type="button"
            className={`cms-tab ${activeTab === 'content' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <FileText size={16} />
            <span>Tribute Copy</span>
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="cms-toast" role="status">
          <Check size={16} />
          <span>{statusMessage}</span>
        </div>
      )}

      {activeTab === 'photos' ? (
        <div className="cms-content">
          {/* High-res Dropzone */}
          <div
            className={`cms-dropzone ${dragOver ? 'is-drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilesUpload(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => handleFilesUpload(e.target.files)}
            />
            <div className="cms-dropzone__icon">
              <Upload size={26} />
            </div>
            <h2 className="cms-dropzone__title">
              {uploading ? 'Uploading full-resolution photos…' : 'Drop Stuti’s photos here or click to browse'}
            </h2>
            <p className="cms-dropzone__hint">
              JPG, PNG, or WebP up to 50 MB each · Stored at 100% original resolution with zero compression
            </p>
          </div>

          <div className="cms-toolbar">
            {hasDefaultPhotos ? (
              <label className="cms-checkbox">
                <input
                  type="checkbox"
                  checked={replaceDefaults}
                  onChange={(e) => setReplaceDefaults(e.target.checked)}
                />
                <span>Automatically replace default sample travel photos when uploading</span>
              </label>
            ) : (
              <button type="button" className="cms-secondary-btn" onClick={handleRestoreDefaults}>
                <RotateCcw size={14} />
                <span>Restore Sample Travel Photos</span>
              </button>
            )}
          </div>

          {/* Photo Cards Grid */}
          <div className="cms-photo-grid">
            {cms.photos.map((photo, idx) => (
              <article key={photo.id} className="cms-photo-card">
                <div className="cms-photo-card__preview">
                  <img
                    src={photo.url}
                    alt={photo.caption || `Photo ${idx + 1}`}
                    style={{ objectPosition: photo.focalPoint || 'center 20%' }}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      setDimensions((prev) => ({
                        ...prev,
                        [photo.id]: `${img.naturalWidth} × ${img.naturalHeight}px`
                      }));
                    }}
                  />
                  <span className="cms-photo-badge">
                    {photo.isDefault ? 'Sample' : `Slide #${idx + 1}`}
                  </span>
                </div>

                <div className="cms-photo-card__body">
                  <div className="cms-photo-meta">
                    <span>{dimensions[photo.id] || 'High-res'}</span>
                    {photo.sizeBytes ? <span>{formatBytes(photo.sizeBytes)}</span> : null}
                  </div>

                  <label className="cms-field">
                    <span>Caption (shown in full-screen lightbox)</span>
                    <input
                      type="text"
                      defaultValue={photo.caption || ''}
                      placeholder="e.g. Smiling through every season"
                      onBlur={(e) => {
                        if (e.target.value !== (photo.caption || '')) {
                          handleUpdatePhoto(photo.id, { caption: e.target.value });
                        }
                      }}
                    />
                  </label>

                  <label className="cms-field">
                    <span>Polaroid Crop Framing</span>
                    <select
                      value={photo.focalPoint || 'center 20%'}
                      onChange={(e) => handleUpdatePhoto(photo.id, { focalPoint: e.target.value })}
                    >
                      {FOCAL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="cms-photo-actions">
                    <div className="cms-order-btns">
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, -1)}
                        disabled={idx === 0}
                        title="Move earlier"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, 1)}
                        disabled={idx === cms.photos.length - 1}
                        title="Move later"
                      >
                        <ArrowDown size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cms-delete-btn"
                      onClick={() => handleDeletePhoto(photo.id)}
                      title="Delete photo"
                    >
                      <Trash2 size={15} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <form className="cms-content cms-form" onSubmit={handleSaveContent}>
          <section className="cms-card">
            <h2 className="cms-card__title">
              <Sparkles size={16} /> Pre-Home Cover Page
            </h2>
            <div className="cms-form-grid">
              <label className="cms-field">
                <span>Greeting</span>
                <input
                  type="text"
                  value={draftContent.preHome.greeting}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      preHome: { ...draftContent.preHome, greeting: e.target.value }
                    })
                  }
                />
              </label>
              <label className="cms-field">
                <span>Name</span>
                <input
                  type="text"
                  value={draftContent.preHome.name}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      preHome: { ...draftContent.preHome, name: e.target.value }
                    })
                  }
                />
              </label>
            </div>
            <label className="cms-field">
              <span>First Paragraph</span>
              <textarea
                rows={3}
                value={draftContent.preHome.paragraph1}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    preHome: { ...draftContent.preHome, paragraph1: e.target.value }
                  })
                }
              />
            </label>
            <label className="cms-field">
              <span>Second Paragraph</span>
              <textarea
                rows={4}
                value={draftContent.preHome.paragraph2}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    preHome: { ...draftContent.preHome, paragraph2: e.target.value }
                  })
                }
              />
            </label>
            <div className="cms-form-grid">
              <label className="cms-field">
                <span>Closing Line</span>
                <input
                  type="text"
                  value={draftContent.preHome.paragraph3}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      preHome: { ...draftContent.preHome, paragraph3: e.target.value }
                    })
                  }
                />
              </label>
              <label className="cms-field">
                <span>Button Text</span>
                <input
                  type="text"
                  value={draftContent.preHome.buttonText}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      preHome: { ...draftContent.preHome, buttonText: e.target.value }
                    })
                  }
                />
              </label>
            </div>
          </section>

          <section className="cms-card">
            <h2 className="cms-card__title">Main Landing Page</h2>
            <label className="cms-field">
              <span>Caption Under Polaroids</span>
              <textarea
                rows={2}
                value={draftContent.heroCarouselCaption}
                onChange={(e) =>
                  setDraftContent({ ...draftContent, heroCarouselCaption: e.target.value })
                }
              />
            </label>

            <label className="cms-field">
              <span>Dreams Section Heading</span>
              <input
                type="text"
                value={draftContent.dreamsSection.heading}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    dreamsSection: { ...draftContent.dreamsSection, heading: e.target.value }
                  })
                }
              />
            </label>

            <div className="cms-form-grid">
              {draftContent.dreamsSection.items.map((item, idx) => (
                <div key={idx} className="cms-subcard">
                  <label className="cms-field">
                    <span>Place #{idx + 1}</span>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const items = [...draftContent.dreamsSection.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        setDraftContent({
                          ...draftContent,
                          dreamsSection: { ...draftContent.dreamsSection, items }
                        });
                      }}
                    />
                  </label>
                  <label className="cms-field">
                    <span>Subtitle</span>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => {
                        const items = [...draftContent.dreamsSection.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        setDraftContent({
                          ...draftContent,
                          dreamsSection: { ...draftContent.dreamsSection, items }
                        });
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>

            <label className="cms-field">
              <span>Seasons Heading</span>
              <input
                type="text"
                value={draftContent.seasonsSection.heading}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    seasonsSection: { ...draftContent.seasonsSection, heading: e.target.value }
                  })
                }
              />
            </label>

            <div className="cms-form-grid">
              <label className="cms-field">
                <span>Season Quote</span>
                <textarea
                  rows={2}
                  value={draftContent.seasonsSection.quote}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      seasonsSection: { ...draftContent.seasonsSection, quote: e.target.value }
                    })
                  }
                />
              </label>
              <label className="cms-field">
                <span>Quote Attribution</span>
                <input
                  type="text"
                  value={draftContent.seasonsSection.author}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      seasonsSection: { ...draftContent.seasonsSection, author: e.target.value }
                    })
                  }
                />
              </label>
            </div>

            <label className="cms-field">
              <span>Season Reflection</span>
              <textarea
                rows={4}
                value={draftContent.seasonsSection.reflection}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    seasonsSection: { ...draftContent.seasonsSection, reflection: e.target.value }
                  })
                }
              />
            </label>

            <label className="cms-field">
              <span>Closing Tribute</span>
              <textarea
                rows={3}
                value={draftContent.closingSection.tribute}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    closingSection: { ...draftContent.closingSection, tribute: e.target.value }
                  })
                }
              />
            </label>

            <label className="cms-field">
              <span>Bottom Keepsake Pill</span>
              <input
                type="text"
                value={draftContent.closingSection.keepsakePill}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    closingSection: {
                      ...draftContent.closingSection,
                      keepsakePill: e.target.value
                    }
                  })
                }
              />
            </label>
          </section>

          <div className="cms-save-bar">
            <button type="submit" className="cms-primary-btn" disabled={savingText}>
              <Check size={16} />
              <span>{savingText ? 'Saving…' : 'Save Tribute Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
