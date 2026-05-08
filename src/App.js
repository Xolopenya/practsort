import { useState } from 'react';
import './CSS/App.css';
import cars from './data.js';
import Table from './components/Table.js';
import Chart from './components/Chart.js';

function App() {
  const [chartData, setChartData] = useState(cars);
  return (
    <div className="App">
       <h3>Раритетные автомобили</h3>
       <Chart data={chartData} />
       <Table 
           data={cars} 
           amountRows={10} 
           showPagination={true}
           onFilterChange={setChartData}
       />
    </div>
  );
}


export default App;