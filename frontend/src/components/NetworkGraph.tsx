import React, { useEffect, useState, useRef, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { Comment } from '../types';

interface Props {
  comments: Comment[];
}

interface GraphNode {
  id: string;
  group: number;
  val: number;
}

interface GraphLink {
  source: string;
  target: string;
}

const NetworkGraph: React.FC<Props> = ({ comments }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(500);

  useEffect(() => {
    if (containerRef.current) {
      setWidth(containerRef.current.clientWidth);
    }
  }, []);

  const graphData = useMemo(() => {
    const nodes: GraphNode[] = [{ id: 'RUMOR', group: 0, val: 20 }];
    const links: GraphLink[] = [];

    comments.forEach((c) => {
      nodes.push({
        id: c.user,
        group: c.stance.includes("Fear") ? 1 : c.stance.includes("Supportive") ? 2 : 3,
        val: 5
      });
      links.push({ source: 'RUMOR', target: c.user });
    });

    return { nodes, links };
  }, [comments]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] border border-cyber-primary/20 rounded-lg overflow-hidden bg-cyber-black">
       <ForceGraph2D
          width={width}
          height={400}
          graphData={graphData}
          nodeLabel="id"
          
          nodeColor={(node: unknown) => {
             const n = node as GraphNode;
             return n.group === 0 ? '#ffffff' : 
                    n.group === 1 ? '#ef4444' : 
                    n.group === 2 ? '#22c55e' : 
                    '#94a3b8';
          }}
          linkColor={() => '#1e293b'}
          backgroundColor="#020617"
        />
    </div>
  );
};

export default NetworkGraph;