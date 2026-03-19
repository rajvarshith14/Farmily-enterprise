import React, { useMemo, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Center, Environment } from '@react-three/drei';
import * as THREE from 'three';
import * as d3 from 'd3-geo';
import indiaGeoJson from '../data/india-states.json';
import { getAggregatedStateData } from '../data/state-agri-data';

const MapPinIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
);

const HelpCircleIcon = ({ onClick }: { onClick: () => void }) => (
    <svg onClick={onClick} xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-400 hover:text-green-500 cursor-pointer transition-colors" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
);

const AlertTriangleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const TrendingDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M12 13a1 1 0 100 2h5a1 1 0 001-1V9a1 1 0 10-2 0v2.586l-4.293-4.293a1 1 0 00-1.414 0L8 9.586 3.707 5.293a1 1 0 00-1.414 1.414l5 5a1 1 0 001.414 0L11 9.414 14.586 13H12z" clipRule="evenodd" />
    </svg>
);

const STATE_COLORS = [
    '#4ade80', '#22c55e', '#16a34a', '#15803d', '#166534',
    '#34d399', '#10b981', '#059669', '#047857'
];

interface StateData {
    shape: THREE.Shape;
    id: string;
    name: string;
    color: string;
}

const StateMesh = ({ data, isSelected, onClick }: { data: StateData, isSelected: boolean, onClick: (name: string) => void }) => {
    const [hovered, setHovered] = useState(false);
    const meshRef = useRef<THREE.Mesh>(null);

    const extrudeSettings = {
        depth: isSelected ? 0.8 : (hovered ? 0.3 : 0.1),
        bevelEnabled: false,
    };

    const color = isSelected ? '#f59e0b' : (hovered ? '#fbbf24' : data.color);

    useFrame((state, delta) => {
        if (meshRef.current) {
            const targetZ = isSelected ? 0.5 : 0;
            meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, 4 * delta);
        }
    });

    const geometry = useMemo(() => {
        return new THREE.ExtrudeGeometry(data.shape, extrudeSettings);
    }, [data.shape, extrudeSettings.depth]);

    return (
        <mesh
            ref={meshRef}
            geometry={geometry}
            onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
            onClick={(e) => {
                e.stopPropagation();
                setHovered(false);
                if (isSelected) {
                    onClick('');
                } else {
                    onClick(data.name);
                }
            }}
        >
            <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
        </mesh>
    );
};

export const IndiaMap3D = ({ onStateClick }: { onStateClick: (stateName: string) => void }) => {
    const [selectedState, setSelectedState] = useState<string | null>(null);
    const [showTooltip, setShowTooltip] = useState(false);

    const statesData = useMemo(() => {
        const projection = d3.geoMercator().fitSize([30, 30], indiaGeoJson as any);
        const parsedStates: StateData[] = [];

        let colorIndex = 0;

        (indiaGeoJson as any).features?.forEach((feature: any) => {
            const geometry = feature.geometry;
            if (!geometry) return;

            let polys = geometry.type === 'Polygon' ? [geometry.coordinates] :
                geometry.type === 'MultiPolygon' ? geometry.coordinates : [];

            polys.forEach((poly: any) => {
                const outerRing = poly[0];
                const shape = new THREE.Shape();

                outerRing.forEach((coord: any, index: number) => {
                    const pt = projection(coord as [number, number]);
                    if (!pt) return;
                    const [x, y] = pt;
                    if (index === 0) shape.moveTo(x, -y);
                    else shape.lineTo(x, -y);
                });

                for (let i = 1; i < poly.length; i++) {
                    const holeRing = poly[i];
                    const hole = new THREE.Path();
                    holeRing.forEach((coord: any, index: number) => {
                        const pt = projection(coord as [number, number]);
                        if (!pt) return;
                        const [x, y] = pt;
                        if (index === 0) hole.moveTo(x, -y);
                        else hole.lineTo(x, -y);
                    });
                    shape.holes.push(hole);
                }

                const stateName = feature.properties?.NAME_1 || feature.properties?.st_nm || feature.properties?.ST_NM || 'Unknown';

                parsedStates.push({
                    shape,
                    id: feature.properties?.ID_1 || feature.properties?.ST_ID || stateName + Math.random(),
                    name: stateName,
                    color: STATE_COLORS[colorIndex % STATE_COLORS.length]
                });
            });
            colorIndex++;
        });

        return parsedStates;
    }, []);

    const handleStateClick = (stateName: string) => {
        setSelectedState(stateName || null);
        onStateClick(stateName);
    };

    const selectedAgriData = selectedState ? getAggregatedStateData(selectedState) : null;

    return (
        <div className="w-full h-[80vh] min-h-[600px] flex flex-col lg:flex-row bg-sky-50 rounded-xl overflow-hidden shadow-inner relative border border-gray-200">
            {/* Map Area */}
            <div className={`relative transition-all duration-500 ease-in-out ${selectedState ? 'w-full lg:w-2/3' : 'w-full'} h-full flex flex-col`}>

                {/* Header */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-md border border-gray-100">
                    <MapPinIcon />
                    <h2 className="text-sm md:text-base font-bold text-gray-800">Statewise Agri Challenges Map</h2>
                    <div className="relative">
                        <HelpCircleIcon onClick={() => setShowTooltip(!showTooltip)} />
                        {showTooltip && (
                            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-64 bg-gray-800 text-white text-xs p-3 rounded-lg shadow-xl z-20 text-center">
                                Explore real farming issues across India. Click a state to learn about local agricultural problems and metrics.
                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-gray-800 rotate-45" />
                            </div>
                        )}
                    </div>
                </div>

                <Canvas camera={{ position: [0, 0, 20], fov: 45 }} className="flex-1 w-full h-full" style={{ display: 'block' }}>
                    <ambientLight intensity={0.6} />
                    <directionalLight position={[10, 10, 10]} intensity={1} castShadow />
                    <pointLight position={[-10, -10, -10]} intensity={0.5} />

                    <OrbitControls
                        enablePan={true}
                        enableZoom={true}
                        enableRotate={false}
                        minDistance={5}
                        maxDistance={40}
                    />

                    <Center>
                        <group position={[0, 0, 0]}>
                            {statesData.map((data, idx) => (
                                <StateMesh
                                    key={data.id + idx}
                                    data={data}
                                    isSelected={selectedState === data.name}
                                    onClick={handleStateClick}
                                />
                            ))}
                        </group>
                    </Center>
                    <Environment preset="city" />
                </Canvas>

                {selectedState && (
                    <button
                        className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-6 py-2 rounded-full shadow-lg text-sm font-bold text-gray-700 hover:bg-green-50 hover:text-green-700 transition-colors z-10 border border-green-100"
                        onClick={() => handleStateClick('')}
                    >
                        Reset Map View
                    </button>
                )}
            </div>

            {/* Info Panel */}
            {selectedState && selectedAgriData && (
                <div className="w-full lg:w-1/3 bg-white h-full border-l border-gray-100 overflow-y-auto animate-in slide-in-from-right-8 duration-300">
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-black text-gray-800">{selectedAgriData.name}</h3>
                            <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                <AlertTriangleIcon /> Reports
                            </div>
                        </div>

                        <p className="text-gray-600 text-sm leading-relaxed mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            {selectedAgriData.description}
                        </p>

                        <div className="mb-6">
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Key Challenges</h4>
                            <div className="flex flex-wrap gap-2">
                                {selectedAgriData.challenges.map((challenge, idx) => (
                                    <span key={idx} className="bg-red-50 text-red-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-red-100">
                                        {challenge}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">State Metrics</h4>
                            <div className="grid gap-3">
                                {Object.entries(selectedAgriData.metrics).map(([key, value], idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                        <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
                                            <TrendingDownIcon />
                                            {key}
                                        </span>
                                        <span className="text-sm font-bold text-gray-800">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
