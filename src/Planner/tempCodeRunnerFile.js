   id: task.tid,
                    type: task.task_type,
                    details: task.description,
                    budget: task.ebudget,
                    status: task.status,
                    staff: task.assigned_staff,
                    vname: task.vendor_name,
                    contact: task.vendor_contact
                }));
                setTask(fetchedtask)
                const sname = data1.map(staff=>({
                    id: staff.uid,
                    name: staff.username
                }));
                setStaffname(sname);
            } catch (Error) {
                console.log("Failed to fetch tasks");
            }
        };
        fetchtasks(eventid);
    }, [eventid])