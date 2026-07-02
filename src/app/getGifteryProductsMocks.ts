export async function getGifteryProducts(MOCK_CASE: number) {

    switch (MOCK_CASE) {
        case 1:
            // Кейс 1: 0 продуктов
            return [];
        case 2:
            // Кейс 2: 3 продукта
            return [
                {
                    id: "1",
                    title: "Product 1",
                    brief: "Brief description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Brief description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 3:
            // Кейс 3: 3 старых продукта + 2 новых
            return [
                {
                    id: "1",
                    title: "Product 1",
                    brief: "Brief description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Brief description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "4",
                    title: "Product 4",
                    brief: "Brief description of Product 4",
                    faces: [300],
                    categories: [70],
                    number_of_uses: 8,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "5",
                    title: "Product 5",
                    brief: "Brief description of Product 5",
                    faces: [75, 125],
                    categories: [44],
                    number_of_uses: 2,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 4:
            // Кейс 4: предыдущие 5 продуктов с обновлённым описанием
            return [
                {
                    id: "1",
                    title: "Product 1666",
                    brief: "Updated description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Updated description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Updated description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "4",
                    title: "Product 4",
                    brief: "Updated description of Product 4",
                    faces: [300],
                    categories: [70],
                    number_of_uses: 8,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "5",
                    title: "Product 5",
                    brief: "Updated description of Product 5",
                    faces: [75, 125],
                    categories: [44],
                    number_of_uses: 2,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 5:
            // Кейс 5: только один продукт из тех, что уже были
            return [
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        default:
            throw new Error('Unknown');
    }
}
