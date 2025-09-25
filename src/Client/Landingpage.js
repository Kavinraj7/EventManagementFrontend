import { useEffect, useState } from "react";
import { useAsyncError, useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./Landingpage.css";
import axios from 'axios';
import { logout } from "../auth/auth";


const baseurl = "http://localhost:8080/client";

export default function ClientLandingpage() {
    const { id } = useParams();
    console.log(id)
    const [Event, setEvent] = useState([]);
    const [Selectedevent, SetSelectedevent] = useState('');
    const [Message, setMessage] = useState('');
    const [ShowPopup, setShowPopup] = useState(false);
    const [Addtask, setAddtask] = useState(false);
    const [Taskdisplay, setTaskdisplay] = useState(null);
    const navigate = useNavigate();
    useEffect(() => {
        const fetchallevent = async (e) => {
            try {
                const response = await axios.get(`${baseurl}/ShowAllEvent`, {
                    params: { id },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });

                if (response.status !== 200) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                };

                const data = response.data; 

                const fetchedevent = data.map(event => ({
                    id: event.eid,
                    name: event.etitle,
                    location: event.elocation,
                    date: event.edate,
                    budget: event.ebudget,
                    pid: event.pid
                }));

                setMessage("Events Fetched Successfully")
                setEvent(fetchedevent);
            
            } catch (e) {
                console.log("Error Fetching Event");
                setMessage("Events Fetching Failed")
            }
        };
        fetchallevent();
    }, []);

    const handleLogout = () => {
    logout(); 
    window.location.replace("/login");
    };

    // HTML to display events and landing page
    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button>Staff Management</button>
                    <button>Contact</button>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>
            <header className="page-header">
                <h1>My Event Dashboard</h1>
                <p>Manage your events and explore what's available</p>
            </header>
            <div className="Navopt">
                <h1>My Events</h1>
                <button onClick={() => { setShowPopup(true) }}>Create Event</button>
            </div>
            <div className="Cardcontainers">
                {Event.length > 0 ?
                    (Event.map(event =>
                    (
                        <div className={event.pid !== 0 ? "acceptedcard" : "card"} key={event.id}>
                            <h1>{event.name}</h1>
                            <div className="details">
                                <h3>{event.location}</h3>
                                <h3>{event.date}</h3>
                                <h2>{event.budget}</h2>
                            </div>
                            <div className="cardbuttons">
                                {/* <button onClick={() => { SetSelectedevent(event.id); setAddtask(true) }}>Add Tasks</button> */}
                                <button onClick={() => setTaskdisplay(event.id)}>View Details</button>
                            </div>
                        </div>
                    ))
                    ) : (<div>No Events Found</div>)
                }
            </div>
            {ShowPopup && <Createevent cid={id} onclose={() => setShowPopup(false)} />}
            {Addtask && <Addtasks eid={Selectedevent} onclose={() => setAddtask(false)} />}
            {Taskdisplay && <Showalltask eventid={Taskdisplay} id={id} onclose={() => setTaskdisplay(null)} />}
        </div>
    );
}

function Createevent({ cid, onclose }) {
    const [Event, setEvent] = useState({
        cid: cid,
        etitle: '',
        edate: '',
        edescription: '',
        elocation: '',
        ebudget: ''
    });
    const [Createdevent, setCreatedevent] = useState('');
    const [Letaddtask, setLetaddtask] = useState(false);
    const [Message, setMessage] = useState('');
    console.log(cid)
    const Handlechange = (e) => {
        const { id, value } = e.target;
        setEvent((prev) => ({
            ...prev,
            [id]: value
        }))
    }
    const addevent = async (e) => {
        console.log("Token:", localStorage.getItem("token"));
        try {
            const response = await axios.post(`${baseurl}/Addevent`, [Event],
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    }
                }
            );
            const data = response.data;
            const createdid = data[0].eid;
            setCreatedevent(createdid);
            return createdid
        } catch (Error) {
            console.log(Error)
        }
    }
    return (
        <div className="event-creation">
            <form>
                <div className="edetails">
                    <h1>Create a Memorable Experience</h1>
                    <input type="text" id="etitle" placeholder="Event Name" onChange={Handlechange} />
                    <input type="date" id="edate" placeholder="Event Date" onChange={Handlechange} />
                    <input type="text" id="edescription" placeholder="Event Description" onChange={Handlechange} />
                    <input type="text" id="elocation" placeholder="Event Location" onChange={Handlechange} />
                    <input type="text" id="ebudget" placeholder="Event Budget" onChange={Handlechange} />
                </div>
                <div className="ebuttons">
                    <button type="button"
                        onClick={async () => {
                            const allFieldsFilled = Object.values(Event).every(value => value !== null && value !== '' && value !== undefined);
                            if (allFieldsFilled) {
                                const id = await addevent();
                                if (id) {
                                    setLetaddtask(true);
                                    setMessage("Add Tasks For Your Event Below");
                                }
                            }
                            else {
                                setMessage("Please Fill All Fields")
                            }

                        }}> Create Event </button>
                    <h2 id="message">{Message}</h2>
                    <button type="button" className="cancel-btn" onClick={onclose}>Close</button>
                </div>
                {Letaddtask ? (<Showalltask eventid={Createdevent} popup={false} />) : null}
            </form>
        </div>
    )
}


function Addtasks({ eid, onclose, onTaskAdded }) {
    const [Task, setTask] = useState({
        tid: '',
        task_name: '',
        task_type: '',
        eid: eid,
        ebudget: ''
    })
    console.log("eid at addtasks:", eid);

    const addingtodb = async () => {
        console.log(Task)
        try {
            const response = await axios.post(`${baseurl}/CreateTasks`, Task,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data1 = response.data
            console.log(data1);
            if(onTaskAdded) onTaskAdded();
            onclose();
        } catch (Error) {
            console.log("Cant update Task", Error);
        }
    }

    const handlechange = (e) => {
        const { id, value } = e.target;
        setTask((prev) => ({
            ...prev,
            [id]: value
        }))
    }

    return (
        <div className="popup-overlay">
            <div className="popup-box">
                <h2>Add Task</h2>
                <input id="task_name" name="task_name" placeholder="Task Details" onChange={handlechange} />

                <select id="task_type" name="task_type" placeholder="Choose Task Type" onChange={handlechange}>
                    <option value="">Choose Task Type</option>
                    <option value="Catering Service">Catering Service</option>
                    <option value="Photography">Photography</option>
                    <option value="Decoration">Decoration</option>
                    <option value="DJ">DJ</option>
                    <option value="Drone Coverage">Drone Coverage</option>
                </select>
                <input id="ebudget" name="ebudget" placeholder="Enter Your Budget of this task" onChange={handlechange} />
                <div className="button-group">
                    <button className="submit-btn" type="button" onClick={async () => { await addingtodb(); onclose() }}>Submit</button>
                    <button className="close-btn" onClick={onclose}>Close</button>
                </div>
            </div>
        </div>
    )
}

function Showalltask({ eventid, onclose, popup = true }) {
    const [Task, setTask] = useState([]);
    const [Addingtask, setAddingtask] = useState(false);

    const fetchtasks = async () => {
        try {
            const response = await axios.get(`${baseurl}/showtasks`, {
                    params: { eid: eventid } , 
                    headers: {Authorization: `Bearer ${localStorage.getItem("token")}`,},
                }
            );
            const data = response.data;
            const fetchedtasks = data.map(task => {
                return {
                    id: task.tid,
                    type: task.task_type,
                    details: task.description,
                    budget: task.ebudget,
                    status: task.status ? task.status : "Posted",
                    staff: task.usermodel ? task.usermodel.username : "Not Assigned",
                    vname: task.vendor_name,
                    contact: task.vendor_contact,
                };
            });
            setTask(fetchedtasks)
            console.log("displaying task")
        } catch (Error) {
            console.log("Failed to fetch tasks", Error)
        }
    };

    useEffect(() => {
        fetchtasks()
    }, [eventid])

    return (
        <>
            {popup ? (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <button className="close-btn" onClick={onclose}>✖</button>
                        <TaskTable tasks={Task} onAddTask={() => setAddingtask(true)} />
                    </div>
                </div>
            ) : (
                <div className="normal-table">
                    <TaskTable tasks={Task} onAddTask={() => setAddingtask(true)} />
                </div>
            )}
            {Addingtask && (
                <Addtasks
                    eid={eventid}
                    onclose={() => setAddingtask(false)}
                    onTaskAdded={() => fetchtasks(eventid)}
                />
            )}
        </>
    );

}

function TaskTable({ tasks, onAddTask }) {
    return (
        <div>
            <h2>Task Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>Task id</th>
                        <th>Task Type</th>
                        <th>Task Details</th>
                        <th>Task Budget</th>
                        <th>Task Status</th>
                        <th>Allocated Staff Name</th>
                        <th>Vendor Name</th>
                        <th>Contact Details</th>
                    </tr>
                </thead>
                <tbody>
                    {tasks.map(t => (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.type}</td>
                            <td>{t.details}</td>
                            <td>{t.budget}</td>
                            <td>{t.status}</td>
                            <td>{t.staff}</td>
                            <td>{t.vname}</td>
                            <td>{t.contact}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <button type="button" onClick={onAddTask}>Add Tasks</button>
        </div>
    );
}
