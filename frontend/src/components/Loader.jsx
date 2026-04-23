export default function Loader({ text = "Loading..." }) {
  return (
    <div className="loader-container" id="loader">
      <div className="loader-spinner">
        <div className="spinner-ring"></div>
        <span className="loader-icon">✈</span>
      </div>
      <p className="loader-text">{text}</p>
    </div>
  );
}
