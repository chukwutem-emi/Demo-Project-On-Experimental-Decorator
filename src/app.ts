// Project Type
enum ProjectStatus {Active, Finish};

class Project {
    constructor(
        public id: string,
        public title: string,
        public description: string,
        public people: number,
        public status: ProjectStatus
    ) {}
}

type Listener = (items: Project[]) => void;

//Project State Management
class ProjectState {
    private projects: Project[] = [];

    private listeners: Listener[] = [];

    private static instance: ProjectState;

    private constructor() {}

    static getInstance() {
        if (this.instance) {
            return this.instance 
        }
        this.instance = new ProjectState();
        return  this.instance;
    };
    addListener(listenerFn: Listener) {
        this.listeners.push(listenerFn);
    }
    addProject(title: string, description: string, numOfPeople: number) {
        const newProject = new Project(Math.random().toString(), title, description, numOfPeople, ProjectStatus.Active)
        this.projects.push(newProject)
        for (const listenerFn of this.listeners) {
            listenerFn(this.projects.slice());
        }
    }
}
const projectState = ProjectState.getInstance();

// validation
interface ValidateAble {
    value: string | number;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
}
function validate(ValidateAbleInput: ValidateAble) {
    let isValid = true;
    if (ValidateAbleInput.required) {
        isValid = isValid && ValidateAbleInput.value.toString().trim().length !== 0;
    }
    if (ValidateAbleInput.minLength != null && typeof ValidateAbleInput.value === "string") {
        isValid = isValid && ValidateAbleInput.value.length >= ValidateAbleInput.minLength
    }
    if (ValidateAbleInput.maxLength != null && typeof ValidateAbleInput.value === "string") {
        isValid = isValid && ValidateAbleInput.value.length <= ValidateAbleInput.maxLength
    }
    if (ValidateAbleInput.min != null && typeof ValidateAbleInput.value === "number") {
        isValid = isValid && ValidateAbleInput.value >= ValidateAbleInput.min 
    }
    if (ValidateAbleInput.max != null && typeof ValidateAbleInput.value === "number") {
        isValid = isValid && ValidateAbleInput.value <= ValidateAbleInput.max 
    }
    return isValid;
}
function AutoBind(_: any, _2: string, description: PropertyDescriptor) {
    const originalMethod= description.value;
    const adjDescriptor: PropertyDescriptor = {
        configurable: true,
        enumerable: false,
        get() {
            const boundFn = originalMethod.bind(this)
            return boundFn;
        }
    };
    return adjDescriptor;
}
//ProjectList Class
class ProjectList {
    templateElement: HTMLTemplateElement;
    hostElement: HTMLDivElement;
    element: HTMLElement;
    assignedProjects: Project[];

    constructor(private type: "active" | "finished") {
        this.templateElement = document.getElementById("project-list")! as HTMLTemplateElement;
        this.hostElement = document.getElementById("app")! as HTMLDivElement;
        this.assignedProjects = [];

        const importedNode = document.importNode(this.templateElement.content, true)
        this.element = importedNode.firstElementChild as HTMLElement;
        this.element.id = `${this.type}-projects`

        projectState.addListener((projects: Project[]) => {
            // Filtering Project with enum

            const relevantProjects = projects.filter((prj) => {
                if (this.type === "active") {
                    return prj.status === ProjectStatus.Active
                } else {
                    return prj.status === ProjectStatus.Finish;
                }
            });

            this.assignedProjects = relevantProjects;

            this.renderProject();
        })
        this.attach();
        this.renderContent();
    }
    private renderProject() {
        const listEl = document.getElementById(`${this.type}-projects-list`)! as HTMLUListElement;

        listEl.innerHTML = "";

        for (const prjItem of this.assignedProjects) {
            const listItem = document.createElement("li");
            listItem.textContent = prjItem.title;
            listEl.appendChild(listItem)
        }
    }
    private renderContent() {
        const listId = `${this.type}-projects-list`
        this.element.querySelector("ul")!.id = listId;
        this.element.querySelector("h2")!.textContent = this.type.toUpperCase() + " PROJECTS"
    }
    private attach() {
        this.hostElement.insertAdjacentElement("beforeend", this.element);
    }
}
// ProjectInput class
class ProjectInput {
    templateElement: HTMLTemplateElement;
    hostElement: HTMLDivElement;
    element: HTMLFormElement;
    titleInputElement: HTMLInputElement;
    descriptionInputElement: HTMLInputElement;
    peopleInputElement: HTMLInputElement;
    constructor() {
        this.templateElement = document.getElementById("project-input")! as HTMLTemplateElement;
        this.hostElement = document.getElementById("app")! as HTMLDivElement;

        const importedNode = document.importNode(this.templateElement.content, true)
        this.element = importedNode.firstElementChild as HTMLFormElement;
        this.element.id = "user-input"
        this.titleInputElement = this.element.querySelector("#title")! as HTMLInputElement;
        this.descriptionInputElement = this.element.querySelector("#description")! as HTMLInputElement;
        this.peopleInputElement = this.element.querySelector("#people")! as HTMLInputElement;

        this.configure();
        this.attach();
    }

    private gatherUserInput() : [string, string, number] | void {
        const enteredTitle = this.titleInputElement.value;
        const enteredDescription = this.descriptionInputElement.value;
        const enteredPeople = this.peopleInputElement.value;

        const titleValidateAble: ValidateAble ={
            value: enteredTitle,
            required: true
        };
        const descriptionValidateAble: ValidateAble ={
            value: enteredDescription,
            required: true,
            maxLength: 5,
            minLength: 1
        };
        const peopleValidateAble: ValidateAble ={
            value: +enteredPeople,
            required: true,
            min: 1,
            max: 5
        };
        if (!validate(titleValidateAble) || !validate(descriptionValidateAble) || !validate(peopleValidateAble)) {
            alert("Invalid input, please try again!.");
            return;
        } else {
            return [enteredTitle, enteredDescription, +enteredPeople];
        }
    }
    private clearInput() {
        this.titleInputElement.value = "";
        this.descriptionInputElement.value = "";
        this.peopleInputElement.value = "";
    };
    
    @AutoBind
    private submitHandler(event: Event) {
        event.preventDefault();
        console.log(this.titleInputElement.value);
        const userInput = this.gatherUserInput();
        if (Array.isArray(userInput)) {
            const [title, desc, people] = userInput;

            projectState.addProject(title, desc, people);

            console.log(title, desc, people);
            this.clearInput();
        }
    }
    private configure() {
        this.element.addEventListener("submit", this.submitHandler)
    }
    private attach() {
        this.hostElement.insertAdjacentElement("afterbegin", this.element);
    }
};

const prjInput = new ProjectInput();
const activePrjList = new ProjectList("active");
const finishedPrjList = new ProjectList("finished");
