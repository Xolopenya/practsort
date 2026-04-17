import { useState, useEffect } from "react";

const initialSortState = [
    { column: "0", direction: false },
    { column: "0", direction: false },
    { column: "0", direction: false }
];
 
const Sort = (props) => {
    const [sortState, setSortState] = useState(initialSortState);

    useEffect(() => {
        setSortState(initialSortState);
    }, [props.sortResetTick]);


    const handleSelectChange = (level, value) => { //обработчик меняем значения в селектах
        const newState = [...sortState];
        newState[level] = { ...newState[level], column: value }; //создаем копию масства состояний и берем новое выбранное состояние

        //при выборе нет на верхних уровнях устанавливаем на нижних значение нет
        if (level === 0 && value === "0") {
            newState[1].column = "0";
            newState[2].column = "0";
        }

        if (level === 1 && value === "0") {
            newState[2].column = "0";
        }

        setSortState(newState);
    };

    const handleDirectionChange = (level, checked) => { // обработчик меняем направления сортировки
        const newState = [...sortState];
        newState[level] = { ...newState[level], direction: checked };
        setSortState(newState);
    };

    const createSortArr = () => { //собираем массив сортировки и проходим по 3 уровням, если где-то 0 то там останавливаем
        let sortArr = [];
        for (const item of sortState) {
            if (item.column === "0") break;
            sortArr.push({
                column: Number(item.column) - 1, //добавляем уровень сортировки в рабочий массив 
                // с учетом что у нас object.value индексы с нуля
                direction: item.direction
            });
        }
        return sortArr;
    };

    const sortData = () => { //запускаем сортировку 
        const sortArr = createSortArr(); //получили нащ массив уровней для сортировки
        const sortedData = [...props.data];

        if (sortArr.length === 0) return; //проверка на пустой выбор

        sortedData.sort((first, second) => {
            for (let { column, direction } of sortArr) {
                const firstCell = Object.values(first)[column];
                const secondCell = Object.values(second)[column];

                // проверяем, являются ли значения числами
                const firstNum = parseFloat(firstCell);
                const secondNum = parseFloat(secondCell);
                const isNumeric = !isNaN(firstNum) && !isNaN(secondNum);

                // для чисел используем числовое сравнение, для строк – localeCompare
                let comparison;
                if (isNumeric) {
                    comparison = firstNum - secondNum;
                } else {
                    comparison = String(firstCell).localeCompare(String(secondCell));
                }

                //с учетом направления сортировки
                if (comparison !== 0) {
                    return direction ? -comparison : comparison;
                }
            }
            return 0;
        });

        props.onSort(sortedData); //передаем отсортированный массив в table
    };

    //сброс сортировки
    const resetSort = () => {
        setSortState([
            { column: "0", direction: false },
            { column: "0", direction: false },
            { column: "0", direction: false }
        ]);
        props.onSort(props.originalData); //возвращаем исходный массив данных
    };

    //список доступных опций 
    const getOptionsForLevel = (level) => {
        const currentSelected = sortState
            .slice(0, level) //берем элементы до текущего уровня
            .map(item => item.column) //берем номер выбранного столбца
            .filter(value => value !== "0"); //методом создаем массив убирая значения 0

        return props.head //список опций их всевозможных заголовков таблицы
            //каждый заголовок превращаем в объект + 1 потому что 0 занято под неты
            .map((item, index) => ({ label: item, value: String(index + 1) }))
            .filter(option => !currentSelected.includes(option.value)); //убираем ранее выбранные опции
    };

    return (
        <div>
            {[0, 1, 2].map((level) => { //берем рисуем три одинаковых блока для уровней
                const isDisabled = //блокировка еcли выше выбрано значение нет
                    (level === 1 && sortState[0].column === "0") ||
                    (level === 2 && (sortState[0].column === "0" || sortState[1].column === "0"));

                const options = getOptionsForLevel(level);

                return (
                    <div key={level}>
                        <select
                            value={sortState[level].column}
                            disabled={isDisabled}
                            onChange={(eve) => handleSelectChange(level, eve.target.value)} //когда берем другой пункт 
                        // в списке берем новое значение и передаем в функцию отработки
                        >
                            <option value="0">Нет</option>
                            {options.map((item) => ( //все доступные поля таблицы
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <label>
                            <input
                                type="checkbox"
                                checked={sortState[level].direction}
                                onChange={(eve) => handleDirectionChange(level, eve.target.checked)} //передаем значение чекбокса
                            />
                            по убыванию?
                        </label>
                    </div>
                );
            })}

            <button type="button" onClick={sortData}>Сортировать</button>
            <button type="button" onClick={resetSort}>Сбросить сортировку</button>
        </div>
    );
};

export default Sort;