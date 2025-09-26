import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./Landingpage.css";
import axios from 'axios';
import { logout } from "../auth/auth";

// Reusable Budget Slider
function BudgetSlider({ id, value, min = 0, max = 100000, step = 1000, onChange, label }) {
  const handle = (e) => {
    const v = Number(e.target.value);
    onChange(String(v)); // keep as string to not alter payload semantics
  };
  return (
    <div className="form-group">
      {label && <label htmlFor={id}>{label}: <strong className="accent">₹{Number(value || 0).toLocaleString()}</strong></label>}
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value || 0}
        onChange={handle}
      />
      <div className="slider-minmax">
        <span>₹{Number(min).toLocaleString()}</span>
        <span>₹{Number(max).toLocaleString()}</span>
      </div>
    </div>
  );
}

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
    const [TaskCounts, setTaskCounts] = useState({}); // eid -> number of tasks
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

                // Compute task counts per event to show ADD TASKS hint for empty events
                try {
                    const counts = {};
                    await Promise.all(fetchedevent.map(async (ev) => {
                        try {
                            const r = await axios.get(`${baseurl}/showtasks`, {
                                params: { eid: ev.id },
                                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                            });
                            counts[ev.id] = Array.isArray(r.data) ? r.data.length : 0;
                        } catch (e2) {
                            counts[ev.id] = 0;
                        }
                    }));
                    setTaskCounts(counts);
                } catch (e3) {
                    console.log('Failed to compute task counts', e3);
                }
            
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

    // Derived stats for header cards
    const totalEvents = Event.length;
    const totalBudget = Event.reduce((sum, e) => sum + (Number(e.budget) || 0), 0);
    const acceptedEvents = Event.filter(e => e.pid && e.pid !== 0).length;
    const clientName = (typeof localStorage !== 'undefined' && (localStorage.getItem('username') || localStorage.getItem('name'))) || 'there';

    // HTML to display events and landing page
    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button>Contact</button>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>
            <header className="page-header">
                <div className="hero">
                    <h1>Hey! {clientName}, Start Managing your events</h1>
                    <p>Plan, budget and track everything in one beautiful dashboard</p>
                </div>
                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-label">Total Events</span>
                        <span className="stat-value">{totalEvents}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Total Budget</span>
                        <span className="stat-value">₹{Number(totalBudget).toLocaleString()}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Accepted</span>
                        <span className="stat-value">{acceptedEvents}</span>
                    </div>
                </div>
            </header>
            <div className="Navopt">
                <h1 className="section-title">My Events</h1>
                <button onClick={() => { setShowPopup(true) }}>Create Event</button>
            </div>
            <div className="Cardcontainers">
                {Event.length > 0 ?
                    (Event.map(event =>
                    (
                        <div className={event.pid !== 0 ? "acceptedcard" : "card"} key={event.id}>
                            <div className="card-cta">
                                {TaskCounts[event.id] === 0 && (
                                    <span className="disclaimer">⚠ ADD TASKS</span>
                                )}
                            </div>
                            <h1>{event.name}</h1>
                            <div className="details">
                                <div className="meta-col">
                                    <div className="meta"><strong>Date:</strong> {event.date || '—'}</div>
                                    <div className="meta"><strong>Location:</strong> {event.location || '—'}</div>
                                </div>
                                <h2>₹{Number(event.budget || 0).toLocaleString()}</h2>
                            </div>
                            <div className="cardbuttons">
                                <button onClick={() => setTaskdisplay({ id: event.id, budget: event.budget })}>Show Details</button>
                            </div>
                        </div>
                    ))
                    ) : (<div className="empty-state">No Events Found</div>)
                }
            </div>
            {ShowPopup && (
                <Createevent 
                    cid={id} 
                    onclose={() => setShowPopup(false)} 
                    onCreated={(created) => {
                        // Map to card structure and prepend without refresh
                        const mapped = {
                            id: created?.id || created?.eid || created?.createdid || created?.cid || Date.now(),
                            name: created?.name || created?.etitle || '',
                            location: created?.location || created?.elocation || '',
                            date: created?.date || created?.edate || '',
                            budget: created?.budget || created?.ebudget || 0,
                            pid: created?.pid ?? 0,
                        };
                        setEvent(prev => [mapped, ...prev]);
                        setTaskCounts(prev => ({ ...prev, [mapped.id]: 0 }));
                        setShowPopup(false);
                    }}
                />
            )}
            {Addtask && <Addtasks eid={Selectedevent} onclose={() => setAddtask(false)} />}
            {Taskdisplay && (
                <Showalltask
                    eventid={Taskdisplay.id}
                    eventBudget={Taskdisplay.budget}
                    id={id}
                    onclose={() => setTaskdisplay(null)}
                    onTasksChanged={(eid, count) => setTaskCounts(prev => ({ ...prev, [eid]: count }))}
                />
            )}
        </div>
    );
}

function Createevent({ cid, onclose, onCreated }) {
    const [Event, setEvent] = useState({
        cid: cid,
        etitle: '',
        edate: '',
        edescription: '',
        elocation: '',
        ebudget: '50000'
    });
    const [Createdevent, setCreatedevent] = useState('');
    const [Letaddtask, setLetaddtask] = useState(false);
    const [Message, setMessage] = useState('');
    const [MessageType, setMessageType] = useState('info');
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
            // Notify parent to prepend new event without refresh
            if (onCreated) {
                onCreated({ ...Event, eid: createdid });
            }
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
                    <BudgetSlider id="ebudget" label="Event Budget" value={Event.ebudget} min={10000} max={1000000} step={5000} onChange={(v)=>setEvent(prev=>({...prev, ebudget: v}))} />
                </div>
                <div className="ebuttons">
                    <button type="button"
                        onClick={async () => {
                            const allFieldsFilled = Object.values(Event).every(value => value !== null && value !== '' && value !== undefined);
                            if (allFieldsFilled) {
                                const id = await addevent();
                                if (id) {
                                    setLetaddtask(true);
                                    setMessageType('info');
                                    setMessage("Add Tasks For Your Event Below");
                                }
                            }
                            else {
                                setMessageType('error');
                                setMessage("Please Fill All Fields");
                            }

                        }}> Create Event </button>
                    <h2 id="message" className={MessageType==='error' ? 'error-text' : 'muted'}>{Message}</h2>
                    <button type="button" className="cancel-btn" onClick={onclose}>Close</button>
                </div>
                {Letaddtask ? (<Showalltask eventid={Createdevent} eventBudget={Event.ebudget} popup={false} />) : null}
            </form>
        </div>
    )
}


function Addtasks({ eid, onclose, onTaskAdded, maxBudget = '100000' }) {
    const [Task, setTask] = useState({
        tid: '',
        task_name: '',
        task_type: '',
        eid: eid,
        ebudget: '0'
    })
    console.log("eid at addtasks:", eid, "maxBudget:", maxBudget);

    const addingtodb = async () => {
        // Guard against exceeding remaining budget
        const taskBudgetNum = Number(Task.ebudget) || 0;
        const maxNum = Number(maxBudget) || 0;
        if (taskBudgetNum <= 0) {
            alert("Task budget must be greater than 0");
            return;
        }
        if (taskBudgetNum > maxNum) {
            alert(`Task budget cannot exceed remaining event budget (₹${maxNum.toLocaleString()}).`);
            return;
        }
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
            <div className="popup-box popup-box-lg">
                <div className="popup-header">
                    <h2>Add Task</h2>
                    <button type="button" className="icon-btn" onClick={onclose} aria-label="Close">✖</button>
                </div>
                <div className="form-grid">
                    <div className="form-group">
                        <label htmlFor="task_name">Task Details</label>
                        <input className="table-input" id="task_name" name="task_name" placeholder="Eg. Catering for 200 guests" onChange={handlechange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="task_type">Task Type</label>
                        <div className="table-select">
                            <select id="task_type" name="task_type" onChange={handlechange}>
                                <option value="">Choose Task Type</option>
                                <option value="Catering Service">Catering Service</option>
                                <option value="Photography">Photography</option>
                                <option value="Decoration">Decoration</option>
                                <option value="DJ">DJ</option>
                                <option value="Drone Coverage">Drone Coverage</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group full-row">
                        <BudgetSlider id="task-ebudget" label={`Task Budget (Remaining: ₹${(Number(maxBudget)||0).toLocaleString()})`} value={Task.ebudget} min={0} max={Number(maxBudget) || 0} step={500} onChange={(v)=> setTask(prev=>({...prev, ebudget: v}))} />
                    </div>
                </div>
                <div className="button-group">
                    <button className="submit-btn" type="button" onClick={async () => { await addingtodb(); if(onTaskAdded) onTaskAdded(); }}>Add Task</button>
                </div>
            </div>
        </div>
    )
}

function Showalltask({ eventid, onclose, popup = true, eventBudget, onTasksChanged }) {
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
                    status: task.status, // show actual backend status
                    staff: task.usermodel ? task.usermodel.username : "Not Assigned",
                    vname: task.vendor_name,
                    contact: task.vendor_contact,
                };
            });
            setTask(fetchedtasks)
            // Inform parent about current task count so UI badges update instantly
            if (onTasksChanged) {
                onTasksChanged(eventid, fetchedtasks.length);
            }
            console.log("displaying task")
            console.log(fetchedtasks)
        } catch (Error) {
            console.log("Failed to fetch tasks", Error)
        }
    };

    useEffect(() => {
        fetchtasks()
    }, [eventid])

    // Auto-refresh tasks periodically while viewing details
    useEffect(() => {
        const intervalId = setInterval(() => {
            fetchtasks();
        }, 5000); // refresh every 5s
        return () => clearInterval(intervalId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventid]);

    // Calculate remaining budget for new tasks
    const totalUsed = Task.reduce((sum, t) => sum + (Number(t.budget) || 0), 0);
    const remaining = Math.max(0, (Number(eventBudget) || 0) - totalUsed);

    return (
        <>
            {popup ? (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <div className="popup-header">
                            <h2>Task Details</h2>
                            <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                                <span style={{color:'#64748b', fontSize:'14px'}}>Remaining: ₹{remaining.toLocaleString()}</span>
                                <button type="button" className="icon-btn" onClick={onclose} aria-label="Close">✖</button>
                            </div>
                        </div>
                        <TaskTable tasks={Task} onAddTask={() => {
                            if (remaining <= 0) {
                                alert('No remaining budget for additional tasks.');
                                return;
                            }
                            setAddingtask(true);
                        }} />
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
                    maxBudget={remaining}
                />
            )}
        </>
    );

}

function TaskTable({ tasks = [], onAddTask }) {
    const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString()}`;
    const statusOptions = ["Posted", "In Progress", "Completed", "Cancelled"]; // display only; does not update backend
    return (
        <div className="table-card">
            <div className="table-toolbar">
                <h3>Task Details</h3>
                <button className="submit-btn" type="button" onClick={onAddTask}>+ Add Task</button>
            </div>
            <div className="table-container">
                <table className="pretty-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Task</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th>Budget</th>
                            <th>Staff</th>
                            <th>Vendor</th>
                            <th>Contact</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((t, idx) => (
                            <tr key={t.id}>
                                <td className="muted">{idx + 1}</td>
                                <td>
                                    <div className="task-name">{t.details || '—'}</div>
                                </td>
                                <td>{t.type || '—'}</td>
                                <td>
                                    <span className="status-badge">{t.status || 'Posted'}</span>
                                </td>
                                <td>{formatCurrency(t.budget)}</td>
                                <td>{t.staff || '—'}</td>
                                <td>{t.vname || '—'}</td>
                                <td>{t.contact || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
