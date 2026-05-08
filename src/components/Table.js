import { useState } from "react";
import TableHead from './TableHead.js';
import TableBody from './TableBody.js';
import Filter from "./Filter.js";
import Sort from "./Sort.js";

/*
   компонент, выводящий на страницу таблицу 
   пропсы: (инструкция которую компонент получил от родителя)
      data - данные для таблицы в виде массива объектов
*/

const Table = (props) => {

    const [dataTable, setDataTable] = useState(props.data); //в dataTable храним данные для ввода в таблицу. 
    // Функция SetDataTable для обновления состояния
    const updateDataTable = (value) => {
        setDataTable(value);
        props.onFilterChange(value); //коллбек onFilterChange 
    };
    //Cоздадим состояние activePage, в котором будет 
    // храниться номер текущей страницы данных (по умолчанию укажем первую страницу), 
    // а также функцию для его обновления:
    const [activePage, setActivePage] = useState("1");

    //Cоздадим обработчик события, в котором будем изменять activePage:
    const changeActive = (event) => {
        setActivePage(event.target.innerHTML);
    };
    //количество страниц разбиения таблицы 
    const n = Math.ceil(dataTable.length / props.amountRows); //вычисляем количество страниц 
    // округлением в большую сторону (с исправлением фильтрации)

    // массив с номерами страниц
    const arr = Array.from({ length: n }, (v, i) => i + 1); //стрелочная функция которая для каждого 
    // индекса i возвращает номер страницы i+1 и i идет от 0 до n-1 

    //формируем совокупность span с номерами страниц
    //  (берем массив arr и для каждого эл-та создаем <span1> ... для номеров страниц)

    //выделяем текущую страницу и добавляем prop numPage
    //const currentPage = Number(props.numPage);
    const [sortResetTick, setSortResetTick] = useState(0);

    const handleClearFilters = () => {
        setDataTable(props.data); //к исходным 
        setActivePage("1");
        setSortResetTick(prev => prev + 1); //отправляем изменение тика состояния в сорт 
    };

    const showPagination = props.showPagination;

    let pages = null;

    if (showPagination) {
        pages = arr.map((item, index) =>
            <span key={index} onClick={changeActive} className={item == activePage ? "active-page" : "page-number"}> {item} </span>
        );
    }

    const head = Array.isArray(props.data) && props.data.length > 0
        ? Object.keys(props.data[0]) : [];

    return ( //передаем в tablebooy три пропса (весь массив зданий, 
        // сколько строк показывать и номер текущей страницы)
        <>
            <h4>Фильтры</h4>
            <Filter filtering={updateDataTable} data={dataTable} fullData={props.data} onResetAll={handleClearFilters} />

            <h4>Сортировки</h4>
            <Sort
                head={head}
                data={dataTable}
                originalData={props.data}
                onSort={updateDataTable}
                sortResetTick={sortResetTick}
            />

            <h4>Таблица</h4>
            <table>
                <TableHead head={Object.keys(props.data[0])} />
                <TableBody body={dataTable} amountRows={showPagination ? props.amountRows : dataTable.length} numPage={activePage} />
            </table>

            {showPagination ? (
                <div className="pagination">{pages}</div>
            ) : null}
        </>
    )
}

export default Table;