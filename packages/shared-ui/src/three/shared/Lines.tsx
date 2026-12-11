type LinesProps = {
  points: Float32Array;
  color: string;
  opacity: number;
};

export const Lines = ({ points, color, opacity }: LinesProps) => (
  <lineSegments>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[points, 3]} />
    </bufferGeometry>
    <lineBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
  </lineSegments>
);
