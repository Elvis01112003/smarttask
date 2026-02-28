from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db, Task, Tag
from datetime import datetime
import json
import random

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///smarttask.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
CORS(app)
db.init_app(app)

with app.app_context():
    db.create_all()

# ─── Task Routes ──────────────────────────────────────────────────────────────

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    status = request.args.get('status')
    tag = request.args.get('tag')
    query = Task.query
    if status:
        query = query.filter_by(status=status)
    if tag:
        query = query.filter(Task.tags.any(Tag.name == tag))
    tasks = query.order_by(Task.ai_priority.desc(), Task.created_at.desc()).all()
    return jsonify([t.to_dict() for t in tasks])

@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.json
    task = Task(
        title=data['title'],
        description=data.get('description', ''),
        due_date=datetime.fromisoformat(data['due_date']) if data.get('due_date') else None,
        status='todo',
        priority=data.get('priority', 'medium'),
        ai_priority=0,
    )
    for name in data.get('tags', []):
        tag = Tag.query.filter_by(name=name).first() or Tag(name=name)
        task.tags.append(tag)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201

@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict())

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json
    task.title = data.get('title', task.title)
    task.description = data.get('description', task.description)
    task.status = data.get('status', task.status)
    task.priority = data.get('priority', task.priority)
    if 'due_date' in data:
        task.due_date = datetime.fromisoformat(data['due_date']) if data['due_date'] else None
    if 'tags' in data:
        task.tags = []
        for name in data['tags']:
            tag = Tag.query.filter_by(name=name).first() or Tag(name=name)
            task.tags.append(tag)
    task.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify(task.to_dict())

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted'})

# ─── AI Routes (Smart Mock) ───────────────────────────────────────────────────

@app.route('/api/ai/prioritize', methods=['POST'])
def ai_prioritize():
    tasks = Task.query.filter(Task.status != 'done').all()
    if not tasks:
        return jsonify({'message': 'No tasks to prioritize', 'updated': 0})

    updated = 0
    for task in tasks:
        score = 50  # base score

        # Priority boost
        if task.priority == 'high':
            score += 30
        elif task.priority == 'medium':
            score += 15

        # Due date urgency
        if task.due_date:
            days_left = (task.due_date - datetime.utcnow()).days
            if days_left < 0:
                score += 30
                reason = f"Overdue by {abs(days_left)} days — needs immediate attention"
            elif days_left == 0:
                score += 28
                reason = "Due today — top priority"
            elif days_left <= 2:
                score += 22
                reason = f"Due in {days_left} day(s) — urgent"
            elif days_left <= 7:
                score += 12
                reason = f"Due in {days_left} days — plan ahead"
            else:
                score += 3
                reason = f"Due in {days_left} days — low urgency"
        else:
            if task.priority == 'high':
                reason = "High priority task — address soon"
            elif task.priority == 'medium':
                reason = "Medium priority — schedule this week"
            else:
                reason = "Low priority — handle when available"

        # In progress boost
        if task.status == 'in_progress':
            score += 10
            reason = "Already in progress — finish to completion"

        task.ai_priority = min(score, 99)
        task.ai_reason = reason
        updated += 1

    db.session.commit()
    return jsonify({'message': f'Prioritized {updated} tasks', 'updated': updated})


@app.route('/api/ai/suggest', methods=['POST'])
def ai_suggest():
    data = request.json
    title = data.get('title', '').lower()
    description = data.get('description', '')

    # Smart suggestions based on task title keywords
    if any(w in title for w in ['design', 'ui', 'wireframe', 'prototype', 'mockup']):
        subtasks = [
            "Research competitor designs and gather inspiration",
            "Create low-fidelity wireframes for key screens",
            "Get stakeholder feedback on wireframes",
            "Build high-fidelity prototype",
            "Conduct usability testing"
        ]
        tips = ["Use Figma for rapid prototyping", "Always validate with real users before finalizing"]
        time = "2-3 days"

    elif any(w in title for w in ['bug', 'fix', 'error', 'issue', 'crash']):
        subtasks = [
            "Reproduce the bug consistently",
            "Check error logs and stack traces",
            "Identify root cause",
            "Write a failing test case",
            "Implement fix and verify tests pass",
            "Deploy to staging and verify"
        ]
        tips = ["Fix the root cause, not just the symptom", "Add a regression test to prevent recurrence"]
        time = "2-4 hours"

    elif any(w in title for w in ['report', 'document', 'write', 'draft', 'summary']):
        subtasks = [
            "Gather all required data and sources",
            "Create an outline with key sections",
            "Write first draft",
            "Review and edit for clarity",
            "Get peer review",
            "Finalize and distribute"
        ]
        tips = ["Start with the executive summary last", "Use bullet points for scannability"]
        time = "3-5 hours"

    elif any(w in title for w in ['meeting', 'interview', 'call', 'presentation']):
        subtasks = [
            "Define the goal and agenda",
            "Prepare talking points and materials",
            "Send calendar invite to participants",
            "Run the meeting and take notes",
            "Send follow-up summary with action items"
        ]
        tips = ["Keep meetings under 45 minutes", "Always end with clear next steps"]
        time = "1-2 hours"

    elif any(w in title for w in ['test', 'testing', 'qa', 'quality']):
        subtasks = [
            "Define test cases and acceptance criteria",
            "Set up test environment",
            "Execute manual test cases",
            "Automate critical test paths",
            "Document results and file bug reports"
        ]
        tips = ["Test edge cases and error states", "Automate repetitive regression tests"]
        time = "4-8 hours"

    elif any(w in title for w in ['deploy', 'release', 'launch', 'ci', 'cd']):
        subtasks = [
            "Verify all tests are passing",
            "Create deployment checklist",
            "Deploy to staging environment",
            "Run smoke tests on staging",
            "Deploy to production",
            "Monitor logs and alerts post-deploy"
        ]
        tips = ["Always have a rollback plan", "Deploy during low-traffic hours"]
        time = "2-4 hours"

    else:
        subtasks = [
            f"Break down '{data.get('title', 'this task')}' into smaller steps",
            "Identify any blockers or dependencies",
            "Allocate focused time block to work on it",
            "Review output and iterate",
            "Mark complete when done"
        ]
        tips = ["Time-box your work to stay focused", "Tackle the hardest part first"]
        time = "1-3 hours"

    return jsonify({
        "subtasks": subtasks,
        "estimated_time": time,
        "tips": tips
    })


@app.route('/api/ai/summarize', methods=['GET'])
def ai_summarize():
    tasks = Task.query.all()
    todo = [t for t in tasks if t.status == 'todo']
    in_progress = [t for t in tasks if t.status == 'in_progress']
    done = [t for t in tasks if t.status == 'done']
    overdue = [t for t in todo if t.due_date and t.due_date < datetime.utcnow()]
    high_priority = [t for t in todo if t.priority == 'high']

    stats = {
        'todo': len(todo),
        'in_progress': len(in_progress),
        'done': len(done),
        'overdue': [t.title for t in overdue],
        'high_priority': [t.title for t in high_priority]
    }

    # Build a smart summary
    parts = []

    if done:
        parts.append(f"Great progress today — you've completed {len(done)} task(s)!")
    else:
        parts.append("Today is a fresh start — let's make it count!")

    if overdue:
        parts.append(f"⚠️ You have {len(overdue)} overdue task(s) that need immediate attention: {', '.join([t.title for t in overdue[:2]])}.")
    elif high_priority:
        parts.append(f"Your top priority today should be: {high_priority[0].title}.")

    if in_progress:
        parts.append(f"You have {len(in_progress)} task(s) in progress — focus on finishing before starting new ones.")
    elif todo:
        parts.append(f"You have {len(todo)} task(s) queued up — pick your most important one and get started!")

    summary = " ".join(parts)

    return jsonify({'summary': summary, 'stats': stats})


# ─── Tags ─────────────────────────────────────────────────────────────────────

@app.route('/api/tags', methods=['GET'])
def get_tags():
    tags = Tag.query.all()
    return jsonify([t.name for t in tags])


if __name__ == '__main__':
    app.run(debug=True, port=5000)