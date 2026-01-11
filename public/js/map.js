mapboxgl.accessToken = mapBoxToken;

const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/streets-v12",
  center: listing.geometry.coordinates,
  zoom: 10,
});

// Controls
map.addControl(new mapboxgl.NavigationControl());

// Marker
new mapboxgl.Marker({ color: "red" })
  .setLngLat(listing.geometry.coordinates)
  .setPopup(
    new mapboxgl.Popup().setHTML(
      `<h5>${listing.location}</h5><p>${listing.description}</p>`
    )
  )
  .addTo(map);