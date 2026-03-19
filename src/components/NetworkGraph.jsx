import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { gsap } from 'gsap';
import { MOVIES } from '../data/mockData';
import { getMovieGraphData } from '../lib/tmdb';

export default function NetworkGraph({ centerMovieId }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const simulationRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function buildGraph() {
      setLoading(true);
      const centerNodeData = await getMovieGraphData(centerMovieId);
      
      if (!active) return;

      const related = MOVIES.filter(m => m.id !== centerMovieId).slice(0, 16);
      
      const nodes = [
        { id: centerNodeData.id, title: centerNodeData.title, isCenter: true, r: 50, data: centerNodeData }
      ];
      
      const links = [];

      related.forEach((m, i) => {
        const strength = m.matchScore;
        const sharedTypes = [];
        if (strength > 90) sharedTypes.push('Director');
        if (strength > 85) sharedTypes.push('Cinematography');
        if (strength > 80) sharedTypes.push('Theme');

        nodes.push({ id: m.id, title: m.title, isCenter: false, r: 20 + (strength - 60) * 0.4, data: m, strength });
        
        links.push({
          source: centerNodeData.id,
          target: m.id,
          value: strength, // Affects line thickness
          shared: sharedTypes,
        });
      });

      renderGraph(nodes, links);
      setLoading(false);
    }

    buildGraph();
    return () => { active = false; simulationRef.current?.stop(); };
  }, [centerMovieId]);

  function renderGraph(nodes, links) {
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Zero-Gravity Force Simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id).distance(d => 300 - (d.value * 1.5))) // Closer = stronger match
      .force('charge', d3.forceManyBody().strength(-600)) // Repel nodes strongly for zero-g floating feel
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(d => d.r + 40).iterations(3));
      
    simulationRef.current = simulation;

    const linkGroup = svg.append('g').attr('class', 'links');
    const nodeGroup = svg.append('g').attr('class', 'nodes');

    // Thematic Resonance Edges (thickness = shared elements)
    const link = linkGroup.selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', d => d.value > 90 ? '#D4AF37' : '#E5E7EB') // Gold for high thematic resonance
      .attr('stroke-width', d => Math.max(1, (d.shared.length * 1.5)))
      .attr('stroke-opacity', d => d.value > 90 ? 0.4 : 0.2);

    const node = nodeGroup.selectAll('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // Canvas Nodes (Light Theme)
    node.append('circle')
      .attr('r', d => d.r)
      .attr('fill', d => d.isCenter ? '#1A1A1A' : '#FFFFFF') // Center node inverse
      .attr('stroke', d => d.isCenter ? '#D4AF37' : '#E5E7EB')
      .attr('stroke-width', d => d.isCenter ? 2 : 1)
      .style('filter', d => d.isCenter ? 'drop-shadow(0 20px 40px rgba(0,0,0,0.15))' : 'drop-shadow(0 10px 20px rgba(0,0,0,0.05))');

    // Typography
    node.append('text')
      .text(d => d.title)
      .attr('y', d => d.isCenter ? 0 : d.r + 20)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', d => d.isCenter ? 'middle' : 'auto')
      .style('font-family', "'Space Grotesk', sans-serif")
      .style('font-size', d => d.isCenter ? '16px' : '11px')
      .style('font-weight', d => d.isCenter ? '600' : '500')
      .style('fill', d => d.isCenter ? '#FFFFFF' : '#1A1A1A')
      .each(function(d) {
        const el = d3.select(this);
        const words = d.title.split(' ');
        if (words.length > 2 && !d.isCenter) {
           el.text('');
           el.append('tspan').text(words.slice(0, 2).join(' ')).attr('x', 0).attr('dy', 0);
           el.append('tspan').text(words.slice(2).join(' ')).attr('x', 0).attr('dy', 14);
        }
      });

    // Hover interactions
    node.on('mouseenter', function(event, d) {
      if (!d.isCenter) {
        d3.select(this).select('circle')
          .transition().duration(200)
          .attr('stroke', '#1A1A1A')
          .attr('stroke-width', 2);
      }
      gsap.to(this, { scale: 1.08, duration: 0.4, ease: 'back.out(2)' });

      link.attr('stroke-opacity', l => (l.source.id === d.id || l.target.id === d.id) ? 0.8 : 0.05);
    })
    .on('mouseleave', function(event, d) {
      if (!d.isCenter) {
        d3.select(this).select('circle')
          .transition().duration(300)
          .attr('stroke', '#E5E7EB')
          .attr('stroke-width', 1);
      }
      gsap.to(this, { scale: 1, duration: 0.4, ease: 'power2.out' });
      link.attr('stroke-opacity', d => d.value > 90 ? 0.4 : 0.2);
    });

    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.2).restart();
      d.fx = d.x; d.fy = d.y;
    }
    function dragged(event, d) {
      d.fx = event.x; d.fy = event.y;
    }
    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null; d.fy = null;
    }
  }

  return (
    <div ref={containerRef} className="absolute inset-0 bg-background overflow-hidden -z-10 pt-20">
      {loading && (
        <div className="absolute inset-x-0 top-1/2 flex flex-col items-center justify-center -translate-y-1/2">
          <div className="w-12 h-12 rounded-full border border-border border-t-[#D4AF37] animate-spin mb-4" />
          <div className="text-text-muted font-display text-[10px] tracking-[0.2em] uppercase">
            Mapping Lineage
          </div>
        </div>
      )}
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
}
