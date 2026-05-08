import * as d3 from "d3";
import { useState } from "react";
import ChartDraw from './ChartDraw.js';

const Chart = (props) => {
    const [ox, setOx] = useState("Марка");
    const [oy, setOy] = useState([true, false, false]); // [max, min, avg]
    const [chartType, setChartType] = useState("scatter");

    const handleSubmit = (event) => {
        event.preventDefault();
        setOx(event.target["ox"].value);
        setOy([
            event.target["oy"][0].checked, // Максимальная
            event.target["oy"][1].checked, // Минимальная
            event.target["oy"][2].checked  // Средняя
        ]);
    };

    const createArrGraph = (data, key) => {
        const groupObj = d3.group(data, d => d[key]);
        let arrGraph = [];
        
        for (let entry of groupObj) {
            const powers = entry[1].map(d => d['Мощность (л.с.)']);
            const minMax = d3.extent(powers);
            const avg = powers.reduce((a, b) => a + b, 0) / powers.length;
            
            arrGraph.push({ 
                labelX: entry[0], 
                values: [minMax[0], minMax[1], avg] // [min, max, avg]
            });
        }
        
        if (key === "Год") {
            arrGraph.sort((a, b) => parseInt(a.labelX) - parseInt(b.labelX));
        }
        
        return arrGraph;
    };

    return (
        <>
            <h4>Визуализация</h4>
            <form onSubmit={handleSubmit}>
                <p>Значение по оси OX:</p>
                <div>
                    <input type="radio" name="ox" value="Марка" defaultChecked={ox === "Марка"} /> Марка<br />
                    <input type="radio" name="ox" value="Страна" /> Страна<br />
                    <input type="radio" name="ox" value="Год" /> Год<br />
                    <input type="radio" name="ox" value="Модель" /> Модель
                </div>

                <p>Значение по оси OY:</p>
                <div>
                    <input type="checkbox" name="oy" defaultChecked={oy[0]} /> Максимальная мощность<br />
                    <input type="checkbox" name="oy" defaultChecked={oy[1]} /> Минимальная мощность<br />
                    <input type="checkbox" name="oy" defaultChecked={oy[2]} /> Средняя мощность
                </div>

                <p>Тип диаграммы:</p>
                <div>
                    <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
                        <option value="scatter">Точечная диаграмма</option>
                        <option value="bar">Гистограмма</option>
                    </select>
                </div>

                <p>
                    <button type="submit">Построить</button>
                </p>
            </form>
            <ChartDraw 
                data={createArrGraph(props.data, ox)}
                oy={oy}
                chartType={chartType}
            />
        </>
    );
};

export default Chart;