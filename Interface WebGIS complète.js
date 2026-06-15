/********************************************************************
 * OMS WEBGIS - REACT + LEAFLET
 * Dashboard SIG Epidémiologique RDC
 * Auteur : CONADESI / OMS Style
 ********************************************************************/

import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  LayersControl,
  LayerGroup,
  ScaleControl
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

const { BaseLayer, Overlay } = LayersControl;

export default function OMSWebGIS() {

  const [epidemie, setEpidemie] = useState([]);
  const [climat, setClimat] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);

  /********************************************************
   * CHARGEMENT DONNEES EPIDEMIOLOGIQUES
   ********************************************************/
  useEffect(() => {

    loadEpidemie();
    loadClimat();

    const interval = setInterval(() => {
      loadEpidemie();
      loadClimat();
    }, 10000);

    return () => clearInterval(interval);

  }, []);

  const loadEpidemie = async () => {
    try {

      const response = await fetch(
        "http://localhost:8000/data"
      );

      const data = await response.json();

      setEpidemie(data);

    } catch (err) {
      console.error(err);
    }
  };

  const loadClimat = async () => {
    try {

      const response = await fetch(
        "http://localhost:8000/climat"
      );

      const data = await response.json();

      setClimat(data);

    } catch (err) {
      console.error(err);
    }
  };

  /********************************************************
   * STATISTIQUES
   ********************************************************/
  const totalCas = epidemie.reduce(
    (sum, row) => sum + (row.cas || 0),
    0
  );

  const totalDeces = epidemie.reduce(
    (sum, row) => sum + (row.deces || 0),
    0
  );

  const totalGueris = epidemie.reduce(
    (sum, row) => sum + (row.gueris || 0),
    0
  );

  /********************************************************
   * UI
   ********************************************************/
  return (

    <div
      style={{
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "row",
        backgroundColor: "#111"
      }}
    >

      {/* SIDEBAR */}
      <div
        style={{
          width: "350px",
          backgroundColor: "#181818",
          color: "white",
          padding: "20px",
          overflowY: "auto"
        }}
      >

        <h2>🌍 OMS WebGIS RDC</h2>

        <hr />

        <h3>Indicateurs</h3>

        <p>🦠 Cas : {totalCas}</p>
        <p>☠️ Décès : {totalDeces}</p>
        <p>💚 Guéris : {totalGueris}</p>

        <hr />

        {selectedRegion && (
          <>
            <h3>Région sélectionnée</h3>

            <p><b>Nom :</b> {selectedRegion.region}</p>
            <p><b>Cas :</b> {selectedRegion.cas}</p>
            <p><b>Décès :</b> {selectedRegion.deces}</p>
            <p><b>Guéris :</b> {selectedRegion.gueris}</p>

            <hr />
          </>
        )}

        <h3>Couche active</h3>

        <ul>
          <li>Cas épidémiologiques</li>
          <li>Données climatiques</li>
          <li>Satellite</li>
          <li>OpenStreetMap</li>
        </ul>

      </div>

      {/* MAP */}
      <div
        style={{
          flex: 1
        }}
      >

        <MapContainer
          center={[-2.88, 23.65]}
          zoom={5}
          style={{
            height: "100%",
            width: "100%"
          }}
        >

          <ScaleControl />

          <LayersControl position="topright">

            {/* OSM */}
            <BaseLayer checked name="OpenStreetMap">

              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

            </BaseLayer>

            {/* Satellite */}
            <BaseLayer name="Satellite">

              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />

            </BaseLayer>

            {/* Cas Epidémiques */}
            <Overlay checked name="Cas Epidémiques">

              <LayerGroup>

                {epidemie.map((item, index) => (

                  <CircleMarker
                    key={index}
                    center={[
                      item.lat,
                      item.lon
                    ]}
                    radius={
                      Math.max(
                        5,
                        Math.sqrt(item.cas)
                      )
                    }
                    pathOptions={{
                      color: "red",
                      fillColor: "red",
                      fillOpacity: 0.6
                    }}
                    eventHandlers={{
                      click: () =>
                        setSelectedRegion(item)
                    }}
                  >

                    <Popup>

                      <h3>{item.region}</h3>

                      <p>Cas : {item.cas}</p>
                      <p>Décès : {item.deces}</p>
                      <p>Guéris : {item.gueris}</p>

                    </Popup>

                  </CircleMarker>

                ))}

              </LayerGroup>

            </Overlay>

            {/* Couche Climat */}
            <Overlay checked name="Climat">

              <LayerGroup>

                {climat.map((item, index) => (

                  <CircleMarker
                    key={index}
                    center={[
                      item.lat,
                      item.lon
                    ]}
                    radius={8}
                    pathOptions={{
                      color: "blue",
                      fillColor: "blue",
                      fillOpacity: 0.7
                    }}
                  >

                    <Popup>

                      <h3>{item.region}</h3>

                      <p>🌡 Température : {item.temperature}</p>
                      <p>🌧 Précipitation : {item.precipitation}</p>
                      <p>💧 Humidité : {item.humidity}</p>

                    </Popup>

                  </CircleMarker>

                ))}

              </LayerGroup>

            </Overlay>

          </LayersControl>

        </MapContainer>

      </div>

    </div>
  );
}