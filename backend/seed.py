"""Seed the database with sample tasks for demo purposes."""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app import app, db
from database import Task, Tag
from datetime import datetime, timedelta

SAMPLE_TASKS = [
    {
        'title': 'Design new onboarding flow',
        'description': 'Create wireframes and prototypes for the revamped user onboarding experience. Focus on reducing drop-off at step 3.',
        'priority': 'high',
        'status': 'in_progress',
        'due_date': datetime.utcnow() + timedelta(days=2),
        'tags': ['design', 'product'],
    },
    {
        'title': 'Fix authentication bug in production',
        'description': 'Users are intermittently getting logged out. Investigate JWT expiry handling.',
        'priority': 'high',
        'status': 'todo',
        'due_date': datetime.utcnow() + timedelta(days=1),
        'tags': ['backend', 'bug'],
    },
    {
        'title': 'Write Q1 performance report',
        'description': 'Compile metrics from all teams and summarize key outcomes and blockers.',
        'priority': 'medium',
        'status': 'todo',
        'due_date': datetime.utcnow() + timedelta(days=5),
        'tags': ['reporting'],
    },
    {
        'title': 'Set up CI/CD pipeline',
        'description': 'Configure GitHub Actions for automated tests and deployments to staging.',
        'priority': 'medium',
        'status': 'todo',
        'due_date': datetime.utcnow() + timedelta(days=7),
        'tags': ['devops', 'backend'],
    },
    {
        'title': 'Update API documentation',
        'description': 'Sync Swagger docs with latest endpoint changes from the v2 release.',
        'priority': 'low',
        'status': 'todo',
        'due_date': datetime.utcnow() + timedelta(days=10),
        'tags': ['docs', 'backend'],
    },
    {
        'title': 'Conduct user interviews',
        'description': 'Schedule and run 5 user interviews to validate the new feature concept.',
        'priority': 'high',
        'status': 'todo',
        'due_date': datetime.utcnow() + timedelta(days=3),
        'tags': ['research', 'product'],
    },
    {
        'title': 'Optimize database queries',
        'description': 'Profile slow endpoints and add proper indexes. Target < 100ms p95.',
        'priority': 'medium',
        'status': 'in_progress',
        'due_date': datetime.utcnow() + timedelta(days=4),
        'tags': ['backend', 'performance'],
    },
    {
        'title': 'Refactor legacy payment module',
        'description': 'Replace old Stripe v2 integration with the new SDK.',
        'priority': 'low',
        'status': 'done',
        'due_date': datetime.utcnow() - timedelta(days=1),
        'tags': ['backend'],
    },
]

with app.app_context():
    db.drop_all()
    db.create_all()

    for t_data in SAMPLE_TASKS:
        tags = t_data.pop('tags', [])
        task = Task(**t_data)
        for tag_name in tags:
            tag = Tag.query.filter_by(name=tag_name).first()
            if not tag:
                tag = Tag(name=tag_name)
                db.session.add(tag)
            task.tags.append(tag)
        db.session.add(task)

    db.session.commit()
    print(f"✅ Seeded {len(SAMPLE_TASKS)} tasks with tags.")
