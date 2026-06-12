const EMBED_URL =
  'https://sketchfab.com/models/b3a97f796e99466b935f201da40ed7c8/embed' +
  '?autostart=1' +
  '&autospin=0.18' +
  '&preload=1' +
  '&ui_infos=0' +
  '&ui_watermark=0' +
  '&ui_watermark_link=0' +
  '&ui_ar=0' +
  '&ui_help=0' +
  '&ui_settings=0' +
  '&ui_vr=0' +
  '&ui_fullscreen=0' +
  '&ui_annotations=0' +
  '&ui_stop=0' +
  '&camera=0';

export default function ModelViewer3D() {
  return (
    <iframe
      title="Tennis Court 3D"
      src={EMBED_URL}
      frameBorder="0"
      allow="autoplay; fullscreen; xr-spatial-tracking"
      allowFullScreen
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        border: 'none',
        borderRadius: 'inherit',
      }}
    />
  );
}
