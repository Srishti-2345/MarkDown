import { useEffect, useMemo, useRef } from "react";
import { Color, Scene, Fog, PerspectiveCamera, Vector3 } from "three";
import ThreeGlobe from "three-globe";
import { useThree, Canvas, extend } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import countries from "../../data/globe.json";

extend({ ThreeGlobe });

const RING_PROPAGATION_SPEED = 3;
const CAMERA_Z = 300;

function hexToRgb(hex) {
  const normalized = hex.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, "$1$1$2$2$3$3");
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalized);
  return match ? { r: parseInt(match[1], 16), g: parseInt(match[2], 16), b: parseInt(match[3], 16) } : { r: 255, g: 255, b: 255 };
}

export function Globe({ globeConfig, data }) {
  const globeRef = useRef(null);
  const config = useMemo(() => ({
    pointSize: 1, atmosphereColor: "#ffffff", showAtmosphere: true,
    atmosphereAltitude: 0.1, polygonColor: "rgba(255,255,255,0.7)",
    globeColor: "#1d072e", emissive: "#000000", emissiveIntensity: 0.1,
    shininess: 0.9, arcTime: 2000, arcLength: 0.9, rings: 1, maxRings: 3,
    ...globeConfig,
  }), [globeConfig]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    globe.globeMaterial().color = new Color(config.globeColor);
    globe.globeMaterial().emissive = new Color(config.emissive);
    globe.globeMaterial().emissiveIntensity = config.emissiveIntensity;
    globe.globeMaterial().shininess = config.shininess;

    const points = [...new Map(data.flatMap((arc) => {
      const rgb = hexToRgb(arc.color);
      const point = (lat, lng) => ({ lat, lng, color: (t) => `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${1 - t})` });
      return [point(arc.startLat, arc.startLng), point(arc.endLat, arc.endLng)];
    }).map((point) => [`${point.lat},${point.lng}`, point])).values()];

    globe.hexPolygonsData(countries.features)
      .hexPolygonResolution(3).hexPolygonMargin(0.7)
      .showAtmosphere(config.showAtmosphere)
      .atmosphereColor(config.atmosphereColor)
      .atmosphereAltitude(config.atmosphereAltitude)
      .hexPolygonColor(() => config.polygonColor)
      .arcsData(data)
      .arcStartLat((arc) => arc.startLat).arcStartLng((arc) => arc.startLng)
      .arcEndLat((arc) => arc.endLat).arcEndLng((arc) => arc.endLng)
      .arcColor((arc) => arc.color).arcAltitude((arc) => arc.arcAlt)
      .arcStroke(() => 0.3).arcDashLength(config.arcLength)
      .arcDashInitialGap((arc) => arc.order).arcDashGap(15)
      .arcDashAnimateTime(() => config.arcTime)
      .pointsData(points).pointColor((point) => point.color(0))
      .pointsMerge(true).pointAltitude(0).pointRadius(config.pointSize)
      .ringColor((point) => (t) => point.color(t))
      .ringMaxRadius(config.maxRings).ringPropagationSpeed(RING_PROPAGATION_SPEED)
      .ringRepeatPeriod((config.arcTime * config.arcLength) / config.rings);

    const interval = window.setInterval(() => {
      const ringPoints = points.filter(() => Math.random() < 0.4);
      globe.ringsData(ringPoints);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [config, data]);

  return <threeGlobe ref={globeRef} />;
}

export function WebGLRendererConfig() {
  const { gl, size } = useThree();
  useEffect(() => {
    gl.setPixelRatio(window.devicePixelRatio);
    gl.setSize(size.width, size.height);
    gl.setClearColor(0xffaaff, 0);
  }, [gl, size.height, size.width]);
  return null;
}

export function World(props) {
  const { globeConfig } = props;
  const scene = useMemo(() => {
    const nextScene = new Scene();
    nextScene.fog = new Fog(0xffffff, 400, 2000);
    return nextScene;
  }, []);

  return (
    <Canvas scene={scene} camera={new PerspectiveCamera(50, 1.2, 180, 1800)}>
      <WebGLRendererConfig />
      <ambientLight color={globeConfig.ambientLight} intensity={0.6} />
      <directionalLight color={globeConfig.directionalLeftLight} position={new Vector3(-400, 100, 400)} />
      <directionalLight color={globeConfig.directionalTopLight} position={new Vector3(-200, 500, 200)} />
      <pointLight color={globeConfig.pointLight} position={new Vector3(-200, 500, 200)} intensity={0.8} />
      <Globe {...props} />
      <OrbitControls enablePan={false} enableZoom={false} minDistance={CAMERA_Z} maxDistance={CAMERA_Z}
        autoRotate autoRotateSpeed={globeConfig.autoRotateSpeed ?? 1}
        minPolarAngle={Math.PI / 3.5} maxPolarAngle={Math.PI - Math.PI / 3} />
    </Canvas>
  );
}
