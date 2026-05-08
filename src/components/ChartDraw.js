import * as d3 from "d3";
import { useRef, useEffect, useMemo,  useState } from "react";

const ChartDraw = (props) => {
    const chartRef = useRef(null);
    const [width, setWidth] = useState(0);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        if (!chartRef.current) return;
        const svg = d3.select(chartRef.current);
        setWidth(parseFloat(svg.style('width')));
        setHeight(parseFloat(svg.style('height')));
    }, []);

    const margin = { top: 10, bottom: 60, left: 40, right: 10 };
    const boundsWidth = width - margin.left - margin.right;
    const boundsHeight = height - margin.top - margin.bottom;

    // Собираем все значения для отображения
    const selectedValues = props.data.flatMap(d => {
        const vals = [];
        if (props.oy[0]) vals.push(d.values[1]); // max (индекс 1)
        if (props.oy[1]) vals.push(d.values[0]); // min (индекс 0)
        if (props.oy[2]) vals.push(d.values[2]); // avg (индекс 2)
        return vals;
    });

    const [min, max] = d3.extent(selectedValues);

    // формируем шкалы для осей
    const scaleX = useMemo(() => {
        return d3
            .scaleBand()
            .domain(props.data.map(d => d.labelX)) //все уникальные значения по оси X
            .range([0, boundsWidth]) //равномерно их распределяем
    }, [props.data, boundsWidth]);

    const scaleY = useMemo(() => {
        return d3
            .scaleLinear()
            .domain([min * 0.85, max * 1.1])
            .range([boundsHeight, 0]);
    }, [boundsHeight, min, max]);

    scaleX.paddingInner(0.1).paddingOuter(0.2); //пространство для столбиков гистограммы

    useEffect(() => {
        const svg = d3.select(chartRef.current);
        svg.selectAll("*").remove();

        // Оси
       const xAxis = d3.axisBottom(scaleX);   //оси с делениями   
        svg.append("g")
            .attr("transform", `translate(${margin.left}, ${height - margin.bottom})`)
            .call(xAxis)
            .selectAll("text")
            .style("text-anchor", "end")
            .attr("dx", "-.8em")
            .attr("dy", ".15em")
            .attr("transform", d => "rotate(-30)");

        const yAxis = d3.axisLeft(scaleY);
        svg.append("g")
            .attr("transform", `translate(${margin.left}, ${margin.top})`)
            .call(yAxis);

        if (props.chartType === "scatter") {
            const pointsData = [];
            if (props.oy[0]) pointsData.push({ index: 1, color: "red", label: "Max" });
            if (props.oy[1]) pointsData.push({ index: 0, color: "blue", label: "Min" });
            if (props.oy[2]) pointsData.push({ index: 2, color: "green", label: "Avg" });

            const allPoints = props.data.flatMap(d =>
                pointsData.map(point => ({
                    labelX: d.labelX,
                    value: d.values[point.index],
                    color: point.color
                }))
            );

            svg.selectAll(".dot")
                .data(allPoints)
                .enter()
                .append("circle")
                .attr("r", 5)
                .attr("cx", d => {
                    const baseX = scaleX(d.labelX) + scaleX.bandwidth() / 2;
                    const offsets = { red: 3, blue: -3, green: 0 };
                    return baseX + (offsets[d.color] || 0);
                })
                .attr("cy", d => scaleY(d.value))
                .attr("transform", `translate(${margin.left}, ${margin.top})`)
                .style("fill", d => d.color);

        } else if (props.chartType === "bar") {
            const fullWidth = scaleX.bandwidth();
            const barWidth = fullWidth / (props.oy.filter(Boolean).length || 1);
            let barIndex = 0;

            if (props.oy[0]) { // Max - красный
                svg.selectAll(".bar-max")
                    .data(props.data)
                    .enter()
                    .append("rect")
                    .attr("class", "bar bar-max")
                    .attr("x", d => scaleX(d.labelX) + (barIndex * barWidth))
                    .attr("width", barWidth * 0.9)
                    .attr("y", d => scaleY(d.values[1]))
                    .attr("height", d => boundsHeight - scaleY(d.values[1]))
                    .attr("transform", `translate(${margin.left}, ${margin.top})`)
                    .style("fill", "red");
                barIndex++;
            }

            if (props.oy[1]) { // Min - синий
                svg.selectAll(".bar-min")
                    .data(props.data)
                    .enter()
                    .append("rect")
                    .attr("class", "bar bar-min")
                    .attr("x", d => scaleX(d.labelX) + (barIndex * barWidth))
                    .attr("width", barWidth * 0.9)
                    .attr("y", d => scaleY(d.values[0]))
                    .attr("height", d => boundsHeight - scaleY(d.values[0]))
                    .attr("transform", `translate(${margin.left}, ${margin.top})`)
                    .style("fill", "blue");
                barIndex++;
            }

            if (props.oy[2]) { // Avg - зеленый
                svg.selectAll(".bar-avg")
                    .data(props.data)
                    .enter()
                    .append("rect")
                    .attr("class", "bar bar-avg")
                    .attr("x", d => scaleX(d.labelX) + (barIndex * barWidth))
                    .attr("width", barWidth * 0.9)
                    .attr("y", d => scaleY(d.values[2]))
                    .attr("height", d => boundsHeight - scaleY(d.values[2]))
                    .attr("transform", `translate(${margin.left}, ${margin.top})`)
                    .style("fill", "green");
            }
        }

    }, [scaleX, scaleY, props.data, props.oy, props.chartType]);

    if (!props.oy.some(v => v)) {
        return (
            <div style={{ color: "red", fontWeight: "bold", margin: "20px" }}>
                Выберите хотя бы одно значение по оси OY
            </div>
        );
    }

    return (
        <svg ref={chartRef}></svg>
    );
};

export default ChartDraw;