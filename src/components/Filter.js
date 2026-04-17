/*
  компонент, для фильтрации таблицы
  пропсы:
     fullData - полные данные, по которым формировалась таблица при загрузке страницы
     data - данные для фильтрации
     filtering - функция обновления данных для фильтрации
*/
const Filter = (props) => {
    //обработчик для удаления
    const handleReset = (event) => {
        event.target.form.reset(); // очищаем все поля формы
        props.filtering(props.fullData); // восстанавливаем исходную таблицу
        props.onResetAll(); //вызываем в table handleclearfilters
    };

    const handleSubmit = (event) => {
        event.preventDefault(); //отменяем перезагрузку страницы

        // создаем словарь со значениями полей формы
        const filterField = {
            "Марка": event.target["brand"].value.toLowerCase(),
            "Модель": event.target["model"].value.toLowerCase(),
            "Страна": event.target["country"].value.toLowerCase(),
            "Тип кузова": event.target["body"].value.toLowerCase(),
            "Двигатель": event.target["engine"].value.toLowerCase(),
            "Трансмиссия": event.target["transmission"].value.toLowerCase(),

            //числовые с учетом условия что если поле пустое, то минус или плюс бесконечность
            "Год": [
                event.target["year_from"].value ? parseInt(event.target["year_from"].value) : -Infinity,
                event.target["year_to"].value ? parseInt(event.target["year_to"].value) : Infinity
            ],
            "Объём (л)": [
                event.target["volume_from"].value ? parseFloat(event.target["volume_from"].value) : -Infinity,
                event.target["volume_to"].value ? parseFloat(event.target["volume_to"].value) : Infinity
            ],
            "Мощность (л.с.)": [
                event.target["power_from"].value ? parseInt(event.target["power_from"].value) : -Infinity,
                event.target["power_to"].value ? parseInt(event.target["power_to"].value) : Infinity
            ],
            "0–100 (с)": [
                event.target["accel_from"].value ? parseFloat(event.target["accel_from"].value) : -Infinity,
                event.target["accel_to"].value ? parseFloat(event.target["accel_to"].value) : Infinity
            ],
            "Тираж (шт.)": [
                event.target["edition_from"].value ? parseInt(event.target["edition_from"].value) : -Infinity,
                event.target["edition_to"].value ? parseInt(event.target["edition_to"].value) : Infinity
            ],
            "Цена, $ (оценка)": [
                event.target["price_from"].value ? parseInt(event.target["price_from"].value) : -Infinity,
                event.target["price_to"].value ? parseInt(event.target["price_to"].value) : Infinity
            ]
        };

        //фильтруем данные по значениям всех полей формы
        let arr = props.fullData;
        for (const key in filterField) {
            if (Array.isArray(filterField[key])) {
                const [min, max] = filterField[key];
                arr = arr.filter(item =>
                    item[key] >= min && item[key] <= max
                );
            } else if (filterField[key]) {
                arr = arr.filter(item =>
                    item[key].toLowerCase().includes(filterField[key]));
            }
        }

        //передаем родительскому компоненту новое состояние - отфильтрованный массив
        props.filtering(arr);
    }

    return (
        <form onSubmit={handleSubmit}>
            <p>
                <label>Марка: </label>
                <input name="brand" type="text" />
            </p>
            <p>
                <label>Модель: </label>
                <input name="model" type="text" />
            </p>
            <p>
                <label>Страна: </label>
                <input name="country" type="text" />
            </p>
            <p>
                <label>Тип кузова: </label>
                <input name="body" type="text" />
            </p>
            <p>
                <label>Двигатель: </label>
                <input name="engine" type="text" />
            </p>
            <p>
                <label>Трансмиссия: </label>
                <input name="transmission" type="text" />
            </p>

            <p>
                <label>Год от: </label>
                <input name="year_from" type="number" />
    
                <label> до: </label>
                <input name="year_to" type="number" />
            </p>
            <p>
                <label>Объём от: </label>
                <input name="volume_from" type="number" step="0.1" />
            
                <label> до: </label>
                <input name="volume_to" type="number" step="0.1" />
            </p>
            <p>
                <label>Мощность от: </label>
                <input name="power_from" type="number" />
            
                <label> до: </label>
                <input name="power_to" type="number" />
            </p>
            <p>
                <label>0–100 от: </label>
                <input name="accel_from" type="number" step="0.1" />
            
                <label> до: </label>
                <input name="accel_to" type="number" step="0.1" />
            </p>
            <p>
                <label>Тираж от: </label>
                <input name="edition_from" type="number" />
            
                <label> до: </label>
                <input name="edition_to" type="number" />
            </p>
            <p>
                <label>Цена от: </label>
                <input name="price_from" type="number" />
            
                <label> до: </label>
                <input name="price_to" type="number" />
            </p>
            <p>
                <button type="submit">Фильтровать</button>
                <button type="button" onClick={handleReset}>Очистить фильтр</button>
            </p>
        </form>
    )
}

export default Filter;