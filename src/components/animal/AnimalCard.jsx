function AnimalCard({ animal, onEdit }) {
    return (
        <div style={{
            background: "#fff",
            borderRadius: 14,
            overflow: "hidden",
            border: "1px solid #ececec",
            boxShadow: "0 4px 12px rgba(0,0,0,.05)",
            transition: ".2s",
        }}>

            <img
                src={animal["Фото"] || "/no-photo.jpg"}
                alt={animal["Кличка питомца"]}
                style={{
                    width: "100%",
                    height: 220,
                    objectFit: "cover",
                }}
            />

            <div style={{ padding: 18 }}>

                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                }}>
                    <h3 style={{ margin: 0 }}>
                        {animal["Кличка питомца"]}
                    </h3>

                    <Badge color={STATUS_COLOR[animal["Статус"]]}>
                        {animal["Статус"]}
                    </Badge>
                </div>

                <div style={{
                    marginTop: 14,
                    display: "grid",
                    gap: 6,
                    color: "#555",
                    fontSize: 14
                }}>

                    <div><b>Вид:</b> {animal["Вид"]}</div>

                    <div><b>Порода:</b> {animal["Порода"]}</div>

                    <div><b>Пол:</b> {animal["Пол"]}</div>

                    <div>
                        <b>Дата рождения:</b>{" "}
                        {animal["Дата рождения"]?.slice(0,10)}
                    </div>

                    <div>
                        <b>Поступил:</b>{" "}
                        {animal["Дата поступления"]?.slice(0,10)}
                    </div>

                </div>

                <Btn
                    variant="primary"
                    style={{
                        width: "100%",
                        marginTop: 18
                    }}
                    onClick={onEdit}
                >
                    Изменить
                </Btn>

            </div>

        </div>
    )
}