export default function DestinationCard({ destination }) {
  const {
    name,
    description,
    estimatedCost,
    rating,
    location,
    imageUrl,
    category,
  } = destination;

  // Generate star rating display
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half = !filled && i < Math.ceil(rating) && rating % 1 >= 0.5;
    return (
      <span key={i} className={`star ${filled ? "filled" : half ? "half" : ""}`}>
        ★
      </span>
    );
  });

  return (
    <article className="destination-card" id={`card-${destination.destinationId}`}>
      <div className="card-image-wrapper">
        <img
          src={imageUrl}
          alt={name}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&q=80";
          }}
        />
        <span className="card-category-badge">{category}</span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{name}</h3>

        <div className="card-location">
          <span className="location-icon">📍</span>
          <span>{location}</span>
        </div>

        <p className="card-description">{description}</p>

        <div className="card-footer">
          <div className="card-rating">{stars}</div>
          <div className="card-cost">
            <span className="cost-label">From</span>
            <span className="cost-value">${estimatedCost?.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
